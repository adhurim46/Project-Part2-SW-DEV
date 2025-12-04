const { google } = require('googleapis');
const Space = require('../models/Space');

/**
 * Calendar Service for syncing bookings with Google Calendar
 * Manages space availability through calendar integration
 */
class CalendarService {
    constructor() {
        this.calendar = null;
        this.calendarId = process.env.GOOGLE_CALENDAR_ID || null;
        this.initialized = false;
    }

    /**
     * Initialize Google Calendar API client
     */
    async initialize() {
        if (this.initialized) {
            return;
        }

        try {
            // For production, use OAuth2. For demo, we'll use service account or API key
            const auth = new google.auth.GoogleAuth({
                keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_KEY || null,
                scopes: ['https://www.googleapis.com/auth/calendar'],
            });

            this.calendar = google.calendar({ version: 'v3', auth });
            this.calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
            this.initialized = true;
            console.log('Google Calendar API initialized');
        } catch (error) {
            console.warn('Google Calendar API not configured. Calendar sync disabled.');
            console.warn('Set GOOGLE_SERVICE_ACCOUNT_KEY and GOOGLE_CALENDAR_ID environment variables to enable.');
            this.initialized = false;
        }
    }

    /**
     * Create a calendar event for a booking
     * @param {object} booking - Booking object
     * @param {object} space - Space object
     * @returns {Promise<object>} Calendar event
     */
    async createBookingEvent(booking, space) {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.calendar) {
            console.log('Calendar sync skipped - API not configured');
            return null;
        }

        try {
            const event = {
                summary: `Booking: ${space.name}`,
                description: `Co-working space booking\nSpace: ${space.name}\nType: ${space.type}\nLocation: ${space.location || 'N/A'}`,
                start: {
                    dateTime: new Date(booking.start_time).toISOString(),
                    timeZone: 'UTC',
                },
                end: {
                    dateTime: new Date(booking.end_time).toISOString(),
                    timeZone: 'UTC',
                },
                location: space.location || '',
                colorId: this.getColorIdForSpaceType(space.type),
            };

            const response = await this.calendar.events.insert({
                calendarId: this.calendarId,
                resource: event,
            });

            return {
                eventId: response.data.id,
                htmlLink: response.data.htmlLink,
                start: response.data.start.dateTime,
                end: response.data.end.dateTime,
            };
        } catch (error) {
            console.error('Error creating calendar event:', error);
            throw new Error(`Failed to create calendar event: ${error.message}`);
        }
    }

    /**
     * Delete a calendar event
     * @param {string} eventId - Google Calendar event ID
     * @returns {Promise<boolean>} Success status
     */
    async deleteBookingEvent(eventId) {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.calendar || !eventId) {
            return false;
        }

        try {
            await this.calendar.events.delete({
                calendarId: this.calendarId,
                eventId: eventId,
            });
            return true;
        } catch (error) {
            console.error('Error deleting calendar event:', error);
            return false;
        }
    }

    /**
     * Check if a time slot is available in the calendar
     * @param {number} spaceId - Space ID
     * @param {Date} startTime - Start time
     * @param {Date} endTime - End time
     * @returns {Promise<boolean>} True if available
     */
    async checkAvailability(spaceId, startTime, endTime) {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.calendar) {
            // If calendar is not configured, assume available
            return true;
        }

        try {
            const space = await Space.findById(spaceId);
            if (!space) {
                return false;
            }

            // Search for events in the time range
            const response = await this.calendar.events.list({
                calendarId: this.calendarId,
                timeMin: new Date(startTime).toISOString(),
                timeMax: new Date(endTime).toISOString(),
                singleEvents: true,
                orderBy: 'startTime',
                q: space.name, // Search for events with space name
            });

            // If no events found, time slot is available
            return !response.data.items || response.data.items.length === 0;
        } catch (error) {
            console.error('Error checking calendar availability:', error);
            // On error, assume available to not block bookings
            return true;
        }
    }

    /**
     * Get color ID for space type (for calendar visualization)
     * @param {string} type - Space type
     * @returns {string} Color ID
     */
    getColorIdForSpaceType(type) {
        const colorMap = {
            'private': '1', // Lavender
            'shared': '5', // Yellow
            'meeting': '9', // Blue
        };
        return colorMap[type.toLowerCase()] || '1';
    }

    /**
     * Sync existing bookings to calendar (for migration)
     * @param {Array} bookings - Array of booking objects
     * @returns {Promise<Array>} Created events
     */
    async syncExistingBookings(bookings) {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.calendar) {
            return [];
        }

        const createdEvents = [];

        for (const booking of bookings) {
            try {
                const space = await Space.findById(booking.space_id);
                if (space) {
                    const event = await this.createBookingEvent(booking, space);
                    if (event) {
                        createdEvents.push(event);
                    }
                }
            } catch (error) {
                console.error(`Error syncing booking ${booking.id}:`, error);
            }
        }

        return createdEvents;
    }
}

module.exports = new CalendarService();

