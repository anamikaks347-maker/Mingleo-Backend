
const express = require('express')
const router = express.Router()

const waitlistController = require('../Controller/waitlistController')
const jwtMiddleware = require('../Middlewares/jwtMiddlewares')
const roleMiddleware = require('../Middlewares/roleMiddlewares')

// Join Waitlist
router.post('/waitlist/join', jwtMiddleware, roleMiddleware('user'), waitlistController.joinWaitlist)
// Get My Waitlist
router.get('/my-waitlist', jwtMiddleware, roleMiddleware('user'), waitlistController.getMyWaitlist)
// Cancel Waitlist
router.put('/waitlist/cancel/:id', jwtMiddleware, roleMiddleware('user'), waitlistController.cancelWaitlist)

module.exports = router
