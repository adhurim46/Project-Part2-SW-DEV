const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/BookingController');

router.post('/', (req, res) => BookingController.createBooking(req, res));
router.post('/payment-intent', (req, res) => BookingController.createPaymentIntent(req, res));
router.post('/confirm-payment', (req, res) => BookingController.confirmPayment(req, res));
router.get('/my', (req, res) => BookingController.getUserBookings(req, res));
router.put('/:id/cancel', (req, res) => BookingController.cancelBooking(req, res));
router.get('/all', (req, res) => BookingController.getAllBookings(req, res));
router.get('/:id', (req, res) => BookingController.getBookingById(req, res));

module.exports = router;

