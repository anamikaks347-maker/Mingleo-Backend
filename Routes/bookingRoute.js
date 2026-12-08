const express = require('express')
const router = express.Router()

const bookingController = require('../Controller/bookingController')
const jwtMiddleware = require('../Middlewares/jwtMiddlewares')
const roleMiddleware = require('../Middlewares/roleMiddlewares')

// Create Booking
router.post('/booking/add', jwtMiddleware, roleMiddleware('user'), bookingController.createBooking)
// Get My Bookings
router.get('/my-bookings', jwtMiddleware, roleMiddleware('user'), bookingController.getMyBookings)
// Cancel Booking
router.put('/booking/cancel/:id', jwtMiddleware, roleMiddleware('user'), bookingController.cancelBooking)
// Get Organizer Bookings
router.get('/organizer/bookings', jwtMiddleware, roleMiddleware('organizer'), bookingController.getOrganizerBookings)

module.exports = router