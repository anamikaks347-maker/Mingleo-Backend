
const bookings = require('../Models/bookingModel')
const activities = require('../Models/activityModel')
const users = require('../Models/userModel')

// Create Booking
exports.createBooking = async (req, res) => {
    try {
        const { activityId, numberOfPeople } = req.body

        const user = await users.findOne({
            email: req.payload.userMail
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const activity = await activities.findById(activityId)

        if (!activity) {
            return res.status(404).json("Activity Not Found")
        }

        if (numberOfPeople > activity.capacity) {
            return res.status(400).json("Not Enough Slots Available")
        }

        const totalAmount = activity.price * numberOfPeople

        const newBooking = new bookings({
            userId: user._id,
            activityId,
            numberOfPeople,
            totalAmount
        })

        await newBooking.save()

        activity.capacity = activity.capacity - numberOfPeople
        await activity.save()

        res.status(201).json("Booking Successful")

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Get My Bookings

exports.getMyBookings = async (req, res) => {
    try {
        const user = await users.findOne({
            email: req.payload.userMail
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const myBookings = await bookings.find({
            userId: user._id
        })
        .populate({
            path: 'activityId',
            model: 'activities',
            select: 'title description category location district date time price image'
        })
        .sort({ createdAt: -1 })

        res.status(200).json(myBookings)

    } catch (error) {
        console.log('Get My Bookings Error:', error)
        res.status(500).json(error.message)
    }
}


// Cancel Booking
exports.cancelBooking = async (req, res) => {
    try {
        const { id } = req.params

        const user = await users.findOne({
            email: req.payload.userMail
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const booking = await bookings.findOne({
            _id: id,
            userId: user._id
        })

        if (!booking) {
            return res.status(404).json("Booking Not Found")
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json("Booking Already Cancelled")
        }

        booking.status = 'cancelled'
        await booking.save()

        const activity = await activities.findById(booking.activityId)

        if (activity) {
            activity.capacity += booking.numberOfPeople
            await activity.save()
        }

        res.status(200).json("Booking Cancelled Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Get Organizer Bookings
exports.getOrganizerBookings = async (req, res) => {
    try {
        const organizer = await users.findOne({
            email: req.payload.userMail,
            role: 'organizer'
        })

        if (!organizer) {
            return res.status(404).json("Organizer Not Found")
        }

        const organizerActivities = await activities.find({
            organizerId: organizer._id
        })

        const activityIds = organizerActivities.map(
            activity => activity._id
        )

        const organizerBookings = await bookings.find({
            activityId: { $in: activityIds }
        })
        .populate({
            path: 'userId',
            select: 'username email'
        })
        .populate({
            path: 'activityId',
            select: 'title'
        })

        res.status(200).json(organizerBookings)

    } catch (error) {
        res.status(500).json(error.message)
    }
}
