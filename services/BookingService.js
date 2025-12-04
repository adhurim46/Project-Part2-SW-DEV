const Booking = require('../models/Booking');
const Space = require('../models/Space');
const User = require('../models/User');
const BookingStrategy = require('../strategies/BookingStrategy');
const NotificationService = require('./NotificationService');
const PaymentService = require('./PaymentService');
const CalendarService = require('./CalendarService');
const DatabaseConnection = require('../database/Connection');

class BookingService {
    /**
     * Create a booking with payment and calendar integration
     * Uses database transactions for atomicity
     */
    async createBooking(userId, spaceId, startTime, endTime, requirePayment = true) {
        const db = DatabaseConnection.getInstance();

        // Use transaction for atomic operation
        return await db.transaction(async (transactionDb) => {
            // Get space details
            const space = await Space.findById(spaceId);
            if (!space) {
                throw new Error('Space not found');
            }

            if (!space.is_active) {
                throw new Error('Space is not available');
            }

            // Validate time range
            if (new Date(endTime) <= new Date(startTime)) {
                throw new Error('End time must be after start time');
            }

            // Check calendar availability
            const calendarAvailable = await CalendarService.checkAvailability(spaceId, startTime, endTime);
            if (!calendarAvailable) {
                throw new Error('Space is not available in the calendar for this time period');
            }

            // Check for conflicts using Strategy pattern
            const strategy = BookingStrategy.getStrategy(space.type);
            const hasConflict = await strategy.hasConflict(spaceId, startTime, endTime);

            if (hasConflict) {
                throw new Error('Space is already booked for this time period. Please select a different time slot.');
            }

            // Calculate booking total if payment is required
            let paymentIntentId = null;
            let amountPaid = null;
            let paymentStatus = 'pending';
            let bookingStatus = 'pending';

            if (requirePayment && space.price_per_hour) {
                const totalAmount = PaymentService.calculateBookingTotal(
                    space.price_per_hour,
                    startTime,
                    endTime
                );

                if (totalAmount > 0) {
                    // Payment will be handled separately via payment endpoint
                    bookingStatus = 'pending_payment';
                } else {
                    bookingStatus = 'confirmed';
                }
            } else {
                bookingStatus = 'confirmed';
            }

            // Create booking with transaction
            const booking = await Booking.create({
                user_id: userId,
                space_id: spaceId,
                start_time: startTime,
                end_time: endTime,
                status: bookingStatus,
                payment_status: paymentStatus,
                amount_paid: amountPaid
            });

            // Create calendar event (non-blocking)
            try {
                const calendarEvent = await CalendarService.createBookingEvent(booking, space);
                if (calendarEvent && calendarEvent.eventId) {
                    await Booking.updateCalendarEvent(booking.id, calendarEvent.eventId);
                }
            } catch (calendarError) {
                console.warn('Calendar event creation failed (non-critical):', calendarError.message);
                // Don't fail the booking if calendar sync fails
            }

            // Get user for notification
            const user = await User.findById(userId);
            if (user) {
                booking.user = user;
            }

            // Notify user using Observer pattern (non-blocking)
            try {
                await NotificationService.notifyBookingConfirmed(booking);
            } catch (notificationError) {
                console.warn('Notification failed (non-critical):', notificationError.message);
            }

            return booking;
        });
    }

    /**
     * Process payment for a booking
     * Updates booking status upon successful payment
     */
    async processPayment(bookingId, paymentIntentId) {
        const db = DatabaseConnection.getInstance();

        return await db.transaction(async (transactionDb) => {
            const booking = await Booking.findById(bookingId);
            if (!booking) {
                throw new Error('Booking not found');
            }

            if (booking.status === 'confirmed') {
                throw new Error('Booking is already confirmed');
            }

            // Get space to calculate amount
            const space = await Space.findById(booking.space_id);
            const calculatedAmount = space && space.price_per_hour 
                ? PaymentService.calculateBookingTotal(space.price_per_hour, booking.start_time, booking.end_time)
                : 0;

            // Confirm payment with Stripe
            const paymentResult = await PaymentService.confirmPayment(paymentIntentId);

            if (paymentResult.success) {
                // Use calculated amount if payment result amount is 0 (test mode)
                const finalAmount = paymentResult.amount > 0 ? paymentResult.amount : calculatedAmount;

                // Update booking with payment info
                await Booking.updatePaymentInfo(bookingId, {
                    payment_intent_id: paymentIntentId,
                    payment_status: 'paid',
                    amount_paid: finalAmount,
                    status: 'confirmed'
                });

                const updatedBooking = await Booking.findById(bookingId);
                
                // Get user and space for notification
                const user = await User.findById(booking.user_id);
                if (user) updatedBooking.user = user;
                if (space) updatedBooking.space = space;

                // Update payment result with correct amount
                paymentResult.amount = finalAmount;

                // Notify user of payment
                try {
                    await NotificationService.notifyPaymentReceived(updatedBooking, paymentResult);
                } catch (notificationError) {
                    console.warn('Payment notification failed:', notificationError.message);
                }

                return updatedBooking;
            } else {
                throw new Error(`Payment failed: ${paymentResult.status || 'Unknown error'}`);
            }
        });
    }

    /**
     * Create payment intent for a booking
     */
    async createPaymentIntent(bookingId) {
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            throw new Error('Booking not found');
        }

        const space = await Space.findById(booking.space_id);
        if (!space || !space.price_per_hour) {
            throw new Error('Space pricing not available');
        }

        const totalAmount = PaymentService.calculateBookingTotal(
            space.price_per_hour,
            booking.start_time,
            booking.end_time
        );

        const paymentIntent = await PaymentService.createPaymentIntent(totalAmount, 'usd', {
            booking_id: bookingId.toString(),
            user_id: booking.user_id.toString(),
            space_id: booking.space_id.toString()
        });

        // Update booking with payment intent ID
        await Booking.updatePaymentInfo(bookingId, {
            payment_intent_id: paymentIntent.paymentIntentId,
            payment_status: 'pending'
        });

        return paymentIntent;
    }

    async getUserBookings(userId) {
        return await Booking.findByUserId(userId);
    }

    async cancelBooking(bookingId, userId) {
        const db = DatabaseConnection.getInstance();

        return await db.transaction(async (transactionDb) => {
            const booking = await Booking.findById(bookingId);
            
            if (!booking) {
                throw new Error('Booking not found');
            }

            if (booking.user_id !== userId) {
                throw new Error('You can only cancel your own bookings');
            }

            if (booking.status === 'cancelled') {
                throw new Error('Booking is already cancelled');
            }

            // Process refund if payment was made
            if (booking.payment_intent_id && booking.payment_status === 'paid') {
                try {
                    await PaymentService.refundPayment(booking.payment_intent_id);
                    console.log(`Refund processed for booking ${bookingId}`);
                } catch (refundError) {
                    console.error('Refund failed:', refundError.message);
                    // Continue with cancellation even if refund fails
                }
            }

            // Delete calendar event if exists
            if (booking.calendar_event_id) {
                try {
                    await CalendarService.deleteBookingEvent(booking.calendar_event_id);
                } catch (calendarError) {
                    console.warn('Calendar event deletion failed:', calendarError.message);
                }
            }

            // Update status
            const updatedBooking = await Booking.updateStatus(bookingId, 'cancelled');

            // Get user for notification
            const user = await User.findById(userId);
            if (user) updatedBooking.user = user;

            // Notify user
            try {
                await NotificationService.notifyBookingCancelled(updatedBooking);
            } catch (notificationError) {
                console.warn('Cancellation notification failed:', notificationError.message);
            }

            return updatedBooking;
        });
    }

    async getAllBookings(status = null) {
        return await Booking.findAll(status);
    }

    async getBookingById(bookingId) {
        return await Booking.findById(bookingId);
    }
}

module.exports = new BookingService();
