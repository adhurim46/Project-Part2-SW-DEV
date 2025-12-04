const nodemailer = require('nodemailer');

/**
 * Observer Pattern Implementation
 * Handles notifications for various booking events
 * Now with real email notifications via Nodemailer
 */
class NotificationService {
    constructor() {
        this.observers = [];
        this.notificationLog = [];
        this.emailTransporter = null;
        this.initializeEmail();
    }

    /**
     * Initialize email transporter
     */
    initializeEmail() {
        try {
            // Configure email transporter
            // For production, use environment variables
            this.emailTransporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: parseInt(process.env.SMTP_PORT || '587'),
                secure: false, // true for 465, false for other ports
                auth: {
                    user: process.env.SMTP_USER || '',
                    pass: process.env.SMTP_PASS || '',
                },
            });

            // Verify connection
            this.emailTransporter.verify((error, success) => {
                if (error) {
                    console.warn('Email service not configured. Notifications will be logged only.');
                    console.warn('Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS environment variables to enable email.');
                    this.emailTransporter = null;
                } else {
                    console.log('Email service ready');
                }
            });
        } catch (error) {
            console.warn('Email service initialization failed:', error.message);
            this.emailTransporter = null;
        }
    }

    // Register an observer
    subscribe(observer) {
        this.observers.push(observer);
    }

    // Remove an observer
    unsubscribe(observer) {
        this.observers = this.observers.filter(obs => obs !== observer);
    }

    // Notify all observers
    async notify(event, data) {
        const notification = {
            event,
            data,
            timestamp: new Date().toISOString()
        };

        this.notificationLog.push(notification);

        // Notify all observers
        for (const observer of this.observers) {
            try {
            await observer.update(notification);
            } catch (error) {
                console.error('Observer notification error:', error);
            }
        }
    }

    /**
     * Send email notification
     * @param {string} to - Recipient email
     * @param {string} subject - Email subject
     * @param {string} html - Email HTML content
     * @param {string} text - Email plain text content
     */
    async sendEmail(to, subject, html, text = '') {
        if (!this.emailTransporter) {
            console.log(`[Email would be sent] To: ${to}, Subject: ${subject}`);
            return false;
        }

        try {
            const mailOptions = {
                from: process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@coworking.com',
                to: to,
                subject: subject,
                html: html,
                text: text || html.replace(/<[^>]*>/g, '') // Strip HTML for text version
            };

            const info = await this.emailTransporter.sendMail(mailOptions);
            console.log(`Email sent: ${info.messageId}`);
            return true;
        } catch (error) {
            console.error('Email sending error:', error);
            return false;
        }
    }

    async notifyBookingConfirmed(booking) {
        const bookingData = booking.toJSON ? booking.toJSON() : booking;
        const notification = {
            type: 'booking_confirmed',
            message: `Your booking at ${bookingData.space_name || 'the space'} has been confirmed`,
            booking: bookingData,
            timestamp: new Date().toISOString()
        };

        console.log(`✓ ${notification.message}`);

        // Send email notification if user email is available
        if (bookingData.user_email || booking.user?.email) {
            const userEmail = bookingData.user_email || booking.user?.email;
            const emailSubject = `Booking Confirmed: ${bookingData.space_name}`;
            const emailHtml = `
                <h2>Booking Confirmed</h2>
                <p>Your co-working space booking has been confirmed!</p>
                <h3>Booking Details:</h3>
                <ul>
                    <li><strong>Space:</strong> ${bookingData.space_name}</li>
                    <li><strong>Location:</strong> ${bookingData.location || 'N/A'}</li>
                    <li><strong>Start Time:</strong> ${new Date(bookingData.start_time).toLocaleString()}</li>
                    <li><strong>End Time:</strong> ${new Date(bookingData.end_time).toLocaleString()}</li>
                    <li><strong>Status:</strong> ${bookingData.status}</li>
                </ul>
                <p>Thank you for using our co-working space booking system!</p>
            `;

            await this.sendEmail(userEmail, emailSubject, emailHtml);
        }

        await this.notify('booking_confirmed', notification);
    }

    async notifyBookingCancelled(booking) {
        const bookingData = booking.toJSON ? booking.toJSON() : booking;
        const notification = {
            type: 'booking_cancelled',
            message: `Your booking at ${bookingData.space_name || 'the space'} has been cancelled`,
            booking: bookingData,
            timestamp: new Date().toISOString()
        };

        console.log(`ℹ ${notification.message}`);

        // Send email notification if user email is available
        if (bookingData.user_email || booking.user?.email) {
            const userEmail = bookingData.user_email || booking.user?.email;
            const emailSubject = `Booking Cancelled: ${bookingData.space_name}`;
            const emailHtml = `
                <h2>Booking Cancelled</h2>
                <p>Your co-working space booking has been cancelled.</p>
                <h3>Booking Details:</h3>
                <ul>
                    <li><strong>Space:</strong> ${bookingData.space_name}</li>
                    <li><strong>Location:</strong> ${bookingData.location || 'N/A'}</li>
                    <li><strong>Start Time:</strong> ${new Date(bookingData.start_time).toLocaleString()}</li>
                    <li><strong>End Time:</strong> ${new Date(bookingData.end_time).toLocaleString()}</li>
                </ul>
                <p>If you have any questions, please contact support.</p>
            `;

            await this.sendEmail(userEmail, emailSubject, emailHtml);
        }

        await this.notify('booking_cancelled', notification);
    }

    async notifyBookingReminder(booking) {
        const bookingData = booking.toJSON ? booking.toJSON() : booking;
        const notification = {
            type: 'booking_reminder',
            message: `Reminder: Your booking at ${bookingData.space_name || 'the space'} is starting soon`,
            booking: bookingData,
            timestamp: new Date().toISOString()
        };

        console.log(`🔔 ${notification.message}`);

        // Send email reminder if user email is available
        if (bookingData.user_email || booking.user?.email) {
            const userEmail = bookingData.user_email || booking.user?.email;
            const emailSubject = `Reminder: Booking at ${bookingData.space_name}`;
            const emailHtml = `
                <h2>Booking Reminder</h2>
                <p>This is a reminder that your booking is starting soon!</p>
                <h3>Booking Details:</h3>
                <ul>
                    <li><strong>Space:</strong> ${bookingData.space_name}</li>
                    <li><strong>Location:</strong> ${bookingData.location || 'N/A'}</li>
                    <li><strong>Start Time:</strong> ${new Date(bookingData.start_time).toLocaleString()}</li>
                    <li><strong>End Time:</strong> ${new Date(bookingData.end_time).toLocaleString()}</li>
                </ul>
                <p>We look forward to seeing you!</p>
            `;

            await this.sendEmail(userEmail, emailSubject, emailHtml);
        }

        await this.notify('booking_reminder', notification);
    }

    async notifyPaymentReceived(booking, paymentInfo) {
        const bookingData = booking.toJSON ? booking.toJSON() : booking;
        const notification = {
            type: 'payment_received',
            message: `Payment received for booking at ${bookingData.space_name}`,
            booking: bookingData,
            payment: paymentInfo,
            timestamp: new Date().toISOString()
        };

        console.log(`💰 ${notification.message}`);

        if (bookingData.user_email || booking.user?.email) {
            const userEmail = bookingData.user_email || booking.user?.email;
            const emailSubject = `Payment Received: ${bookingData.space_name}`;
            const emailHtml = `
                <h2>Payment Received</h2>
                <p>Your payment has been successfully processed!</p>
                <h3>Payment Details:</h3>
                <ul>
                    <li><strong>Amount:</strong> $${paymentInfo.amount}</li>
                    <li><strong>Transaction ID:</strong> ${paymentInfo.paymentIntentId}</li>
                    <li><strong>Status:</strong> ${paymentInfo.status}</li>
                </ul>
                <h3>Booking Details:</h3>
                <ul>
                    <li><strong>Space:</strong> ${bookingData.space_name}</li>
                    <li><strong>Start Time:</strong> ${new Date(bookingData.start_time).toLocaleString()}</li>
                    <li><strong>End Time:</strong> ${new Date(bookingData.end_time).toLocaleString()}</li>
                </ul>
            `;

            await this.sendEmail(userEmail, emailSubject, emailHtml);
        }

        await this.notify('payment_received', notification);
    }

    getNotificationLog() {
        return this.notificationLog;
    }

    getNotificationsByUserId(userId) {
        return this.notificationLog.filter(notification => {
            return notification.data && notification.data.booking && 
                   notification.data.booking.user_id === userId;
        });
    }
}

module.exports = new NotificationService();
