
const activities = require('../Models/activityModel')
const users = require('../Models/userModel')
const cloudinary = require('../Config/cloudinary')

// Upload image to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            { folder: 'mingleo/activities' },
            (error, result) => {
                if (error) {
                    reject(error)
                } else {
                    resolve(result.secure_url)
                }
            }
        ).end(file.buffer)
    })
}

// Create Activity
exports.createActivity = async (req, res) => {
    try {
        const organizer = await users.findOne({
            email: req.payload.userMail,
            role: 'organizer',
            isVerified: true
        })

        if (!organizer) {
            return res.status(403).json("Organizer Not Verified")
        }

        const {
            title, description, category, skillLevel,
            location, district, date, time, price, capacity
        } = req.body

        const image = req.file
            ? await uploadToCloudinary(req.file)
            : ''

        const newActivity = new activities({
            title,
            description,
            category,
            skillLevel,
            location,
            district,
            date,
            time,
            price,
            capacity,
            image,
            organizerId: organizer._id
        })

        await newActivity.save()

        res.status(201).json({
            message: "Activity Created Successfully",
            activity: newActivity
        })

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Get All Activities
exports.getAllActivities = async (req, res) => {
    try {
        const allActivities = await activities.find()
        res.status(200).json(allActivities)
    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Get Organizer Activities
exports.getOrganizerActivities = async (req, res) => {
    try {
        const organizer = await users.findOne({
            email: req.payload.userMail,
            role: 'organizer'
        })

        if (!organizer) {
            return res.status(404).json("Organizer Not Found")
        }

        const allActivities = await activities.find({
            organizerId: organizer._id
        })

        res.status(200).json(allActivities)

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Get Single Activity
exports.getSingleActivity = async (req, res) => {
    try {
        const { id } = req.params

        const activity = await activities.findById(id)
            .populate('organizerId', 'username email isVerified')

        if (!activity) {
            return res.status(404).json("Activity Not Found")
        }

        res.status(200).json(activity)

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Update Activity
exports.updateActivity = async (req, res) => {
    try {
        const { id } = req.params

        const organizer = await users.findOne({
            email: req.payload.userMail,
            role: 'organizer'
        })

        if (!organizer) {
            return res.status(404).json("Organizer Not Found")
        }

        const updateData = {
            ...req.body,
            organizerId: organizer._id
        }

        if (req.file) {
            updateData.image = await uploadToCloudinary(req.file)
        }

        const updatedActivity = await activities.findOneAndUpdate(
            {
                _id: id,
                $or: [
                    { organizerId: organizer._id },
                    { organizerId: null }
                ]
            },
            { $set: updateData },
            { new: true, runValidators: true }
        )

        if (!updatedActivity) {
            return res.status(404).json("Activity Not Found or Not Assigned to You")
        }

        res.status(200).json({
            message: "Activity Updated Successfully",
            activity: updatedActivity
        })

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Delete Activity
exports.deleteActivity = async (req, res) => {
    try {
        const { id } = req.params

        const organizer = await users.findOne({
            email: req.payload.userMail,
            role: 'organizer'
        })

        if (!organizer) {
            return res.status(404).json("Organizer Not Found")
        }

        const deletedActivity = await activities.findOneAndDelete({
            _id: id,
            organizerId: organizer._id
        })

        if (!deletedActivity) {
            return res.status(404).json("Activity Not Found")
        }

        res.status(200).json("Activity Deleted Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Admin Delete Activity
exports.adminDeleteActivity = async (req, res) => {
    try {
        const { id } = req.params

        const activity = await activities.findByIdAndDelete(id)

        if (!activity) {
            return res.status(404).json("Activity Not Found")
        }

        res.status(200).json("Activity Deleted Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}
