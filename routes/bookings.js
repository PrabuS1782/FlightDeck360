const express = require('express');
const { createBooking, getUserBookings, getAllBookings, updateBookingStatus, getBookingById } = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');
const checkRole = require('../middleware/role');

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getUserBookings);
router.get('/', protect, checkRole(['admin']), getAllBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id/status', protect, checkRole(['admin']), updateBookingStatus);

module.exports = router;