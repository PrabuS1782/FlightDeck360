const express = require('express');
const { getFlights, getFlightById, createFlight, updateFlight, deleteFlight } = require('../controllers/flightController');
const { protect } = require('../middleware/auth');
const checkRole = require('../middleware/role');

const router = express.Router();

router.get('/', getFlights);
router.get('/:id', getFlightById);
router.post('/', protect, checkRole(['admin']), createFlight);
router.put('/:id', protect, checkRole(['admin']), updateFlight);
router.delete('/:id', protect, checkRole(['admin']), deleteFlight);

module.exports = router;