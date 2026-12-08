
const waitlists = require('../Models/waitlistModel')
const activities = require('../Models/activityModel')
const users = require('../Models/userModel')

// Join Waitlist
exports.joinWaitlist = async (req, res) => {
    try {
        const { activityId, numberOfPeople } = req.body

        const user = await users.findOne({
            email: req.payload.userMail
        })

        const activity = await activities.findById(activityId)

        if (!activity) {
            return res.status(404).json("Activity Not Found")
        }

        if (activity.capacity > 0) {
            return res.status(400).json("Activity Slots Available. Please Book Directly")
        }

        const existingWaitlist = await waitlists.findOne({
            userId: user._id,
            activityId,
            status: 'waiting'
        })

        if (existingWaitlist) {
            return res.status(406).json("Already Joined Waitlist")
        }

        const newWaitlist = new waitlists({
            userId: user._id,
            activityId,
            numberOfPeople: Number(numberOfPeople)
        })

        await newWaitlist.save()

        res.status(201).json("Added to Waitlist Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}
// Get My Waitlist
exports.getMyWaitlist = async (req, res) => {
    try {
        const user = await users.findOne({
            email: req.payload.userMail
        })

        const myWaitlist = await waitlists.find({
            userId: user._id
        }).populate('activityId')

        res.status(200).json(myWaitlist)

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Cancel Waitlist
exports.cancelWaitlist = async (req, res) => {
    try {
        const { id } = req.params

        const user = await users.findOne({
            email: req.payload.userMail
        })

        const waitlist = await waitlists.findOne({
            _id: id,
            userId: user._id
        })

        if (!waitlist) {
            return res.status(404).json("Waitlist Not Found")
        }

        if (waitlist.status === 'cancelled') {
            return res.status(400).json("Already Cancelled")
        }

        waitlist.status = 'cancelled'

        await waitlist.save()

        res.status(200).json("Waitlist Cancelled Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}

