
const mongoose = require('mongoose')

const activitySchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },
    skillLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
},

    location: {
        type: String,
        required: true
    },

    district: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    time: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    capacity: {
        type: Number,
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    organizerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    }

}, { timestamps: true })

const activities = mongoose.model('activities', activitySchema)

module.exports = activities
