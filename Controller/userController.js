const users = require('../Models/userModel')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const activities = require('../Models/activityModel')
const bookings = require('../Models/bookingModel')

// User Registration 
exports.register = async (req,res)=>{
    try{
        const {username,email,password} = req.body

        const existingUser = await users.findOne({email})

        if(existingUser){
            return res.status(406).json("User Already Exists")
        }
        const handlePassword = await bcrypt.hash(password,10)
        const newUser = new users({
            username,
            email,
            password:handlePassword
        })
        await newUser.save()
        res.status(201).json("Registration Successful")
    } catch(error){
        res.status(500).json(error)
    }
}


// User Login
exports.userLogin = async(req,res)=>{
    try{
        const {email,password}=req.body
     const existingUser = await users.findOne({ email })
        
        if(existingUser){
            const passwordResult = await bcrypt.compare(password,existingUser.password)

            if(passwordResult){
                const token = jwt.sign(
                  { role: existingUser.role, userMail: existingUser.email },
                  process.env.JWT_SECRET,{ expiresIn: '1d' }
              
                )


                const { password, ...userData } = existingUser.toObject()
                 res.status(200).json({
                 token:token,
                 user:userData
              })  

            }
            else{
                res.status(401).json({msg:"Invalid Email/Password"})
            }
        }
        else{
            res.status(401).json({msg:"Invalid Email/Password"})
        }

    }catch(error){
        console.log("Login Error:",error)
        res.status(500).json({message:error.message})
    }
}

// Get User Profile
exports.getUserProfile = async (req,res)=>{
    try{
        const user = await users.findOne({
            email:req.payload.userMail
        }).select('-password')
        if(!user){
            return res.status(404).json("User Not Found")
        }
        res.status(200).json(user)
    }catch(error){
        res.status(500).json(error.message

        )
    }
}

// Admin Test

// Admin Test
exports.adminTest = async (req, res) => {
    res.status(200).json({
        msg: "Welcome Admin"
    })
}


 // Create Admin
exports.createAdmin = async (req, res) => {
    try {
        const { username, email, password } = req.body

        const existingUser = await users.findOne({ email })

        if (existingUser) {
            return res.status(406).json("User Already Exists")
        }

        const handlePassword = await bcrypt.hash(password, 10)

        const newAdmin = new users({
            username,
            email,
            password: handlePassword,
            role: 'admin'
        })

        await newAdmin.save()

        res.status(201).json("Admin Created Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}


exports.organizerRegister = async (req, res) => {
    try {
        const {
            username,
            email,
            password,
            profession,
            specialization
        } = req.body

        const existingUser = await users.findOne({ email })

        if (existingUser) {
            return res.status(406).json("User Already Exists")
        }

        if (!profession || !specialization) {
            return res.status(400).json(
                "Profession and Specialization are Required"
            )
        }

        const handlePassword = await bcrypt.hash(password, 10)

        const newOrganizer = new users({
            username,
            email,
            password: handlePassword,
            profession,
            specialization,
            role: 'organizer'
        })

        await newOrganizer.save()

        res.status(201).json(
            "Organizer Registration Successful. Waiting for Admin Verification"
        )

    } catch (error) {
        res.status(500).json(error.message)
    }
}



// View Pending Organizers

exports.getPendingOrganizers = async (req, res) => {
    try {
        const organizers = await users.find({
            role: 'organizer',
            isVerified: { $ne: true }
        }).select('-password')

        res.status(200).json(organizers)

    } catch (error) {
        res.status(500).json(error.message)
    }
}

 // Verify Organizer
exports.verifyOrganizer = async (req, res) => {
    try {
        const { id } = req.params

        const organizer = await users.findOneAndUpdate(
            { _id: id, role: 'organizer' },
            { isVerified: true },
            { new: true }
        ).select('-password')

        if (!organizer) {
            return res.status(404).json("Organizer Not Found")
        }

        res.status(200).json("Organizer Verified Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}
// Get All Users
exports.getAllUsers = async (req, res) => {
    try {
        const allUsers = await users.find({
            role: 'user'
        }).select('-password')

        res.status(200).json(allUsers)

    } catch (error) {
        res.status(500).json(error.message)
    }
}
// Get All Organizers
exports.getAllOrganizers = async (req, res) => {
    try {
        const allOrganizers = await users.find({
            role: 'organizer'
        }).select('-password')

        res.status(200).json(allOrganizers)

    } catch (error) {
        res.status(500).json(error.message)
    }
}
// Delete User
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params

        const deletedUser = await users.findOneAndDelete({
            _id: id,
            role: 'user'
        })

        if (!deletedUser) {
            return res.status(404).json("User Not Found")
        }

        res.status(200).json("User Deleted Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}
// Delete Organizer
exports.deleteOrganizer = async (req, res) => {
    try {
        const { id } = req.params

        const deletedOrganizer = await users.findOneAndDelete({
            _id: id,
            role: 'organizer'
        })

        if (!deletedOrganizer) {
            return res.status(404).json("Organizer Not Found")
        }

        res.status(200).json("Organizer Deleted Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }

}
// Admin Dashboard Summary
exports.getDashboardSummary = async (req, res) => {
    try {
        const totalUsers = await users.countDocuments({ role: 'user' })

        const totalOrganizers = await users.countDocuments({ role: 'organizer' })

        const totalActivities = await activities.countDocuments()

        const totalBookings = await bookings.countDocuments()

        res.status(200).json({
            totalUsers,
            totalOrganizers,
            totalActivities,
            totalBookings
        })
    }
    catch (error) {
        res.status(500).json(error.message)
    }
}
// Update Organizer Profile
exports.updateOrganizerProfile = async (req, res) => {
    try {
        const { profession, specialization } = req.body

        if (!profession || !specialization) {
            return res.status(400).json(
                "Profession and Specialization are Required"
            )
        }

        const updatedOrganizer = await users.findOneAndUpdate(
            { email: req.payload.userMail },
            {
                profession,
                specialization
            },
            { new: true, runValidators: true }
        ).select('-password')

        if (!updatedOrganizer) {
            return res.status(404).json("Organizer Not Found")
        }

        res.status(200).json({
            message: "Profile Updated Successfully",
            user: updatedOrganizer
        })

    } catch (error) {
        res.status(500).json(error.message)
    }
}