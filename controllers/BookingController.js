const BookingService = require('../services/BookingService');
const ValidationService = require('../services/ValidationService');

class BookingController {
    async createBooking(req, res) {
        try {
            const userId = req.session.userId;
            if (!userId) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const { space_id, start_time, end_time, require_payment } = req.body;

            // Validate input
            if (!space_id || !start_time || !end_time) {
                return res.status(400).json({ error: 'Space ID, start time, and end time are required' });
            }

            const timeValidation = ValidationService.validateTimeRange(start_time, end_time);
            if (!timeValidation.valid) {
                return res.status(400).json({ error: timeValidation.message });
            }

            const booking = await BookingService.createBooking(
                userId, 
                space_id, 
                start_time, 
                end_time, 
                require_payment !== false
            );
            
            // If booking requires payment, create payment intent automatically
            let paymentIntent = null;
            if (booking.status === 'pending_payment') {
                try {
                    paymentIntent = await BookingService.createPaymentIntent(booking.id);
                } catch (paymentError) {
                    console.error('Payment intent creation error:', paymentError);
                    // Continue without payment intent - booking is still created
                }
            }
            
            res.status(201).json({ 
                message: booking.status === 'pending_payment' 
                    ? 'Booking created. Please complete payment to confirm.' 
                    : 'Booking created successfully', 
                booking,
                requires_payment: booking.status === 'pending_payment',
                payment_intent: paymentIntent ? {
                    client_secret: paymentIntent.clientSecret,
                    payment_intent_id: paymentIntent.paymentIntentId,
                    amount: paymentIntent.amount
                } : null
            });
        } catch (error) {
            console.error('Booking creation error:', error);
            res.status(400).json({ error: error.message });
        }
    }

    async createPaymentIntent(req, res) {
        try {
            const userId = req.session.userId;
            if (!userId) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const { booking_id } = req.body;

            if (!booking_id) {
                return res.status(400).json({ error: 'Booking ID is required' });
            }

            // Verify booking belongs to user
            const booking = await BookingService.getBookingById(booking_id);
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }

            if (booking.user_id !== userId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            const paymentIntent = await BookingService.createPaymentIntent(booking_id);
            res.json({ 
                message: 'Payment intent created', 
                client_secret: paymentIntent.clientSecret,
                payment_intent_id: paymentIntent.paymentIntentId,
                amount: paymentIntent.amount
            });
        } catch (error) {
            console.error('Payment intent creation error:', error);
            res.status(400).json({ error: error.message });
        }
    }

    async confirmPayment(req, res) {
        try {
            const userId = req.session.userId;
            if (!userId) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const { booking_id, payment_intent_id, card_details } = req.body;

            if (!booking_id || !payment_intent_id) {
                return res.status(400).json({ error: 'Booking ID and Payment Intent ID are required' });
            }

            // Verify booking belongs to user
            const booking = await BookingService.getBookingById(booking_id);
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }

            if (booking.user_id !== userId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            // If card details are provided, validate them
            if (card_details) {
                // Basic validation
                if (!card_details.cardholder_name || !card_details.card_number || 
                    !card_details.card_expiry || !card_details.card_cvv) {
                    return res.status(400).json({ error: 'All card details are required' });
                }

                // Validate card number (basic Luhn check would be ideal, but simple length check for now)
                const cardNumber = card_details.card_number.replace(/\s/g, '');
                if (cardNumber.length < 13 || cardNumber.length > 19) {
                    return res.status(400).json({ error: 'Invalid card number' });
                }

                // Validate expiry format
                if (!/^\d{2}\/\d{2}$/.test(card_details.card_expiry)) {
                    return res.status(400).json({ error: 'Invalid expiry date format. Use MM/YY' });
                }

                // Validate CVV
                if (card_details.card_cvv.length < 3 || card_details.card_cvv.length > 4) {
                    return res.status(400).json({ error: 'Invalid CVV' });
                }

                console.log('Card details received (last 4 digits):', cardNumber.slice(-4));
            }

            const updatedBooking = await BookingService.processPayment(booking_id, payment_intent_id);
            res.json({ 
                message: 'Payment processed successfully', 
                booking: updatedBooking 
            });
        } catch (error) {
            console.error('Payment confirmation error:', error);
            res.status(400).json({ error: error.message });
        }
    }

    async getUserBookings(req, res) {
        try {
            const userId = req.session.userId;
            if (!userId) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const bookings = await BookingService.getUserBookings(userId);
            res.json(bookings);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async cancelBooking(req, res) {
        try {
            const userId = req.session.userId;
            if (!userId) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const { id } = req.params;
            const booking = await BookingService.cancelBooking(id, userId);
            res.json({ message: 'Booking cancelled successfully', booking });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getAllBookings(req, res) {
        try {
            const role = req.session.role;
            if (role !== 'admin') {
                return res.status(403).json({ error: 'Admin access required' });
            }

            const { status } = req.query;
            const bookings = await BookingService.getAllBookings(status);
            res.json(bookings);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getBookingById(req, res) {
        try {
            const { id } = req.params;
            const booking = await BookingService.getBookingById(id);
            
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }

            res.json(booking);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new BookingController();

