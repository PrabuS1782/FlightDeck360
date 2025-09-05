const Flight = require('../models/Flight');

// Get all flights with optional filtering
const getFlights = async (req, res) => {
    try {
        const { from, to, date } = req.query;
        let filter = {};
        
        if (from) filter.from = from;
        if (to) filter.to = to;
        if (date) {
            const startDate = new Date(date);
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
            filter.journeyDateTime = {
                $gte: startDate,
                $lt: endDate
            };
        }
        
        const flights = await Flight.find(filter).sort({ journeyDateTime: 1 });
        res.json(flights);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get a single flight by ID
const getFlightById = async (req, res) => {
    try {
        const flight = await Flight.findById(req.params.id);
        
        if (flight) {
            res.json(flight);
        } else {
            res.status(404).json({ message: 'Flight not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a new flight (Admin only)
const createFlight = async (req, res) => {
    try {
        const { flightNumber, flightName, from, to, journeyDateTime, capacity, price } = req.body;
        
        const flightExists = await Flight.findOne({ flightNumber });
        
        if (flightExists) {
            return res.status(400).json({ message: 'Flight already exists' });
        }
        
        const flight = await Flight.create({
            flightNumber,
            flightName,
            from,
            to,
            journeyDateTime,
            capacity,
            availableSeats: capacity,
            price
        });
        
        res.status(201).json(flight);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update a flight (Admin only)
const updateFlight = async (req, res) => {
    try {
        const { flightName, from, to, journeyDateTime, capacity, price } = req.body;
        
        const flight = await Flight.findById(req.params.id);
        
        if (flight) {
            flight.flightName = flightName || flight.flightName;
            flight.from = from || flight.from;
            flight.to = to || flight.to;
            flight.journeyDateTime = journeyDateTime || flight.journeyDateTime;
            
            if (capacity) {
                const seatDifference = capacity - flight.capacity;
                flight.capacity = capacity;
                flight.availableSeats += seatDifference;
            }
            
            flight.price = price || flight.price;
            
            const updatedFlight = await flight.save();
            res.json(updatedFlight);
        } else {
            res.status(404).json({ message: 'Flight not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete a flight (Admin only)
const deleteFlight = async (req, res) => {
    try {
        const flight = await Flight.findById(req.params.id);
        
        if (flight) {
            await Flight.deleteOne({ _id: req.params.id });
            res.json({ message: 'Flight removed' });
        } else {
            res.status(404).json({ message: 'Flight not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getFlights, getFlightById, createFlight, updateFlight, deleteFlight };