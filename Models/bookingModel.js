
const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },

    activityId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'activities',
        required: true
    },

    bookingDate: {
        type: Date,
        default: Date.now
    },

    numberOfPeople: {
        type: Number,
        required: true,
        min: 1
    },

    totalAmount: {
        type: Number,
        required: true
    },

    // Booking Status
    status: {
        type: String,
        default: 'pending',
        enum: ['pending', 'confirmed', 'cancelled']
    },

    // Payment Status
    paymentStatus: {
        type: String,
        default: 'pending',
        enum: ['pending', 'succeeded', 'failed', 'refunded']
    },

    // Stripe Details
    stripeSessionId: {
        type: String,
        default: null
    },

    stripePaymentIntentId: {
        type: String,
        default: null
    }

}, { timestamps: true })

const bookings = mongoose.model('bookings', bookingSchema)

module.exports = bookings
