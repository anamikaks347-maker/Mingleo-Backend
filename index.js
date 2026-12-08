
require('dotenv').config()

const express = require('express')
const cors = require ('cors')
const router = require('./Routes/routes')
const userRoute = require('./Routes/userRoute')
const activityRoute = require('./Routes/activityRoute')
const app = express()
const bookingRoute = require('./Routes/bookingRoute')
const waitlistRoute = require('./Routes/waitlistRoute')
const postRoute = require('./Routes/postRoute')
const paymentRoute = require('./Routes/paymentRoute')
const paymentController = require('./Controller/paymentController')

app.post(
    '/stripe-webhook',
    express.raw({ type: 'application/json' }),
    paymentController.handleStripeWebhook
)

app.use(cors())
app.use(express.json())
app.use('/uploads',express.static('./uploads'))



app.use(router)
app.use(userRoute)
app.use(activityRoute)
app.use(bookingRoute)
app.use(waitlistRoute)
app.use(postRoute)
app.use(paymentRoute)


require('./dbConnect/db')

const PORT = process .env.PORT || 3000

app.listen(PORT,()=>{
    console.log(`Mingelo Server running at:${PORT}`)
})