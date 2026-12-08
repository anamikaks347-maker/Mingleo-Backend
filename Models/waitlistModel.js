
const mongoose = require('mongoose')

const waitlistSchema = new mongoose.Schema({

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

    numberOfPeople: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        default: 'waiting',
        enum: ['waiting', 'notified', 'confirmed', 'cancelled']
    }

}, { timestamps: true })

const waitlists = mongoose.model('waitlists', waitlistSchema)

module.exports = waitlists
