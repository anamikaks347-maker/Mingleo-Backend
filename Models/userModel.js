
const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    phone: {
        type: String
    },

    profession: {
        type: String,
        default: ''
    },

    specialization: {
        type: String,
        default: ''
    },

    role: {
        type: String,
        default: "user",
        enum: ['user', 'organizer', 'admin']
    },

    isVerified: {
        type: Boolean,
        default: false
    }

})

const users = mongoose.model('users', userSchema)

module.exports = users
