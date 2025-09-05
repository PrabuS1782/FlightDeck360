const Booking = require('../models/Booking');
const Flight = require('../models/Flight');

// Create a new booking
const createBooking = async (req, res) => {
    try {
        const { flightId, passengers, assistanceRequired } = req.body;
        
        const flight = await Flight.findById(flightId);
        
        if (!flight) {
            return res.status(404).json({ message: 'Flight not found' });
        }
        
        if (flight.availableSeats < passengers.length) {
            return res.status(400).json({ message: 'Not enough seats available' });
        }
        
        const totalAmount = flight.price * passengers.length;
        
        const booking = await Booking.create({
            passenger: req.user._id,
            flight: flightId,
            passengers,
            numberOfTravellers: passengers.length,
            assistanceRequired: assistanceRequired || false,
            totalAmount
        });
        
        // Update available seats
        flight.availableSeats -= passengers.length;
        await flight.save();
        
        const populatedBooking = await Booking.findById(booking._id)
            .populate('flight')
            .populate('passenger', 'name email');
        
        res.status(201).json(populatedBooking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get user's bookings
const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ passenger: req.user._id })
            .populate('flight')
            .sort({ createdAt: -1 });
        
        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all bookings (Admin only)
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('flight')
            .populate('passenger', 'name email')
            .sort({ createdAt: -1 });
        
        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update booking status (Admin only)
const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        
        const booking = await Booking.findById(req.params.id)
            .populate('flight');
        
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        // If rejecting a booking, return the seats to available
        if (status === 'Rejected' && booking.status !== 'Rejected') {
            const flight = await Flight.findById(booking.flight._id);
            flight.availableSeats += booking.numberOfTravellers;
            await flight.save();
        }
        
        // If approving a previously rejected booking, deduct the seats
        if (status === 'Approved' && booking.status === 'Rejected') {
            const flight = await Flight.findById(booking.flight._id);
            
            if (flight.availableSeats < booking.numberOfTravellers) {
                return res.status(400).json({ message: 'Not enough seats available' });
            }
            
            flight.availableSeats -= booking.numberOfTravellers;
            await flight.save();
        }
        
        booking.status = status;
        const updatedBooking = await booking.save();
        
        res.json(updatedBooking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get booking by ID
const getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('flight')
            .populate('passenger', 'name email');
        
        if (booking) {
            // Check if the user is authorized to view this booking
            if (req.user.role !== 'admin' && booking.passenger._id.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to view this booking' });
            }
            
            res.json(booking);
        } else {
            res.status(404).json({ message: 'Booking not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createBooking, getUserBookings, getAllBookings, updateBookingStatus, getBookingById };