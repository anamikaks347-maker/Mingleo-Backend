const express = require('express')
const router = express.Router()

const paymentController = require('../Controller/paymentController')
const jwtMiddleware = require('../Middlewares/jwtMiddlewares')
const roleMiddleware = require('../Middlewares/roleMiddlewares')

router.post('/payment/create-checkout',jwtMiddleware,roleMiddleware('user'),paymentController.createCheckoutSession)
router.get('/payment/verify',jwtMiddleware,paymentController.verifyPayment)
// Cancel Pending Payment
router.put('/payment/cancel',jwtMiddleware,roleMiddleware('user'),paymentController.cancelPendingPayment)

module.exports = router