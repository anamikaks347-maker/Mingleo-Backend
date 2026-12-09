
const Stripe = require('stripe')
const stripe = Stripe(process.env.STRIPE_SECRET_KEY)

const bookings = require('../Models/bookingModel')
const activities = require('../Models/activityModel')
const users = require('../Models/userModel')

// Create Stripe Checkout Session
exports.createCheckoutSession = async (req, res) => {
    let reservedActivity = null
    let booking = null

    try {
        const { activityId, numberOfPeople } = req.body

        if (!activityId || !Number.isInteger(numberOfPeople) || numberOfPeople < 1) {
            return res.status(400).json('Invalid booking details')
        }

        const user = await users.findOne({
            email: req.payload.userMail
        })

        if (!user) {
            return res.status(404).json('User Not Found')
        }

        const activity = await activities.findById(activityId)

        if (!activity) {
            return res.status(404).json('Activity Not Found')
        }

        const totalAmount = activity.price * numberOfPeople

        // Reserve available seats
        reservedActivity = await activities.findOneAndUpdate(
            {
                _id: activityId,
                capacity: { $gte: numberOfPeople }
            },
            {
                $inc: { capacity: -numberOfPeople }
            },
            { new: true }
        )

        if (!reservedActivity) {
            return res.status(400).json('Not Enough Available Seats')
        }

        // Create pending booking
        booking = await bookings.create({
            userId: user._id,
            activityId: activity._id,
            numberOfPeople,
            totalAmount,
            status: 'pending',
            paymentStatus: 'pending'
        })

        // Create Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
           allowed_payment_method_types: ['card'],
            mode: 'payment',
            customer_email: user.email,

            line_items: [
                {
                    price_data: {
                        currency: 'inr',
                        product_data: {
                            name: activity.title
                        },
                        unit_amount: Math.round(activity.price * 100)
                    },
                    quantity: numberOfPeople
                }
            ],

            metadata: {
                bookingId: booking._id.toString()
            },

            success_url: 'https://mingleo-frontend.vercel.app/payment-success?session_id={CHECKOUT_SESSION_ID}',
            cancel_url: `https://mingleo-frontend.vercel.app/payment-failed?booking_id=${booking._id}`
        })

        booking.stripeSessionId = session.id
        await booking.save()

        res.status(200).json({
            message: 'Checkout Session Created',
            checkoutUrl: session.url
        })

    } catch (error) {

        if (booking) {
            await bookings.findByIdAndDelete(booking._id)
        }

        if (reservedActivity) {
            await activities.findByIdAndUpdate(
                req.body.activityId,
                {
                    $inc: { capacity: req.body.numberOfPeople }
                }
            )
        }

        res.status(500).json(error.message)
    }
}


// Handle Stripe Webhook
exports.handleStripeWebhook = async (req, res) => {
    const signature = req.headers['stripe-signature']

    let event

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        )

    } catch (error) {
        return res.status(400).send(`Webhook Error: ${error.message}`)
    }

    try {
        const session = event.data.object

        // Payment Successful
        if (event.type === 'checkout.session.completed') {

            if (session.payment_status === 'paid') {

                await bookings.findOneAndUpdate(
                    {
                        stripeSessionId: session.id,
                        paymentStatus: 'pending'
                    },
                    {
                        $set: {
                            status: 'confirmed',
                            paymentStatus: 'succeeded',
                            stripePaymentIntentId: session.payment_intent
                        }
                    }
                )
            }
        }

        // Checkout Expired
        if (event.type === 'checkout.session.expired') {

            const booking = await bookings.findOneAndUpdate(
                {
                    stripeSessionId: session.id,
                    paymentStatus: 'pending'
                },
                {
                    $set: {
                        status: 'cancelled',
                        paymentStatus: 'failed'
                    }
                },
                { new: true }
            )

            if (booking) {
                await activities.findByIdAndUpdate(
                    booking.activityId,
                    {
                        $inc: {
                            capacity: booking.numberOfPeople
                        }
                    }
                )
            }
        }

        res.status(200).json({ received: true })

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}


// Verify Stripe Payment
exports.verifyPayment = async (req, res) => {

    try {
        const { session_id } = req.query

        if (!session_id) {
            return res.status(400).json('Session ID Missing')
        }

        // Retrieve actual Stripe session
        const session = await stripe.checkout.sessions.retrieve(session_id)

        if (session.payment_status !== 'paid') {
            return res.status(400).json('Payment Not Completed')
        }

        // Find booking using Stripe Session ID
        const booking = await bookings.findOne({
            stripeSessionId: session.id
        })

        if (!booking) {
            return res.status(404).json('Booking Not Found')
        }

        // Verify booking belongs to logged-in user
        const user = await users.findOne({
            email: req.payload.userMail
        })

        if (!user) {
            return res.status(404).json('User Not Found')
        }

        if (booking.userId.toString() !== user._id.toString()) {
            return res.status(403).json('Unauthorized Booking Access')
        }

        // Confirm booking
        booking.status = 'confirmed'
        booking.paymentStatus = 'succeeded'
        booking.stripePaymentIntentId = session.payment_intent

        await booking.save()

        res.status(200).json({
            message: 'Payment Verified Successfully',
            booking
        })

    } catch (error) {
        res.status(500).json(error.message)
    }
}



// Cancel Pending Payment
exports.cancelPendingPayment = async (req, res) => {

    try {
        const { booking_id } = req.query

        if (!booking_id) {
            return res.status(400).json('Booking ID Missing')
        }

        const user = await users.findOne({
            email: req.payload.userMail
        })

        if (!user) {
            return res.status(404).json('User Not Found')
        }

        const booking = await bookings.findOne({
            _id: booking_id,
            userId: user._id
        })

        if (!booking) {
            return res.status(404).json('Booking Not Found')
        }

        if (
            booking.paymentStatus === 'succeeded' ||
            booking.status === 'confirmed'
        ) {
            return res.status(400).json('Payment Already Completed')
        }

        if (booking.status === 'cancelled') {
            return res.status(200).json('Booking Already Cancelled')
        }

        // Check Stripe session
        if (booking.stripeSessionId) {

            const session = await stripe.checkout.sessions.retrieve(
                booking.stripeSessionId
            )

            // If payment is already completed
            if (session.payment_status === 'paid') {

                booking.status = 'confirmed'
                booking.paymentStatus = 'succeeded'
                booking.stripePaymentIntentId = session.payment_intent

                await booking.save()

                return res.status(200).json('Payment Already Completed')
            }

            // Expire only if session is open
            if (session.status === 'open') {

                await stripe.checkout.sessions.expire(session.id)

            } else if (session.status === 'expired') {

                console.log('Checkout Session Already Expired')

            }
        }

        // Cancel pending booking only once
        const cancelledBooking = await bookings.findOneAndUpdate(
            {
                _id: booking._id,
                userId: user._id,
                status: 'pending',
                paymentStatus: 'pending'
            },
            {
                $set: {
                    status: 'cancelled',
                    paymentStatus: 'failed'
                }
            },
            { new: true }
        )

        // Restore available seats only if booking was cancelled now
        if (cancelledBooking) {

            await activities.findByIdAndUpdate(
                booking.activityId,
                {
                    $inc: {
                        capacity: booking.numberOfPeople
                    }
                }
            )

            return res.status(200).json(
                'Booking Cancelled Successfully'
            )
        }

        return res.status(200).json(
            'Booking Already Cancelled'
        )

    } catch (error) {

        console.log('Cancel Payment Error:', error.message)

        res.status(500).json({
            message: error.message
        })
    }
}
