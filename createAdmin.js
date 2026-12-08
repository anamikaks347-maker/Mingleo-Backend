
require('dotenv').config()

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const users = require('./Models/userModel')

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.CONNECTION_STRING)

        const existingAdmin = await users.findOne({
            role: 'admin'
        })

        if (existingAdmin) {
            console.log("Admin Already Exists")
            return
        }

        const handlePassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        )

        const newAdmin = new users({
            username: process.env.ADMIN_USERNAME,
            email: process.env.ADMIN_EMAIL,
            password: handlePassword,
            role: 'admin'
        })

        await newAdmin.save()

        console.log("Admin Created Successfully")

    } catch (error) {
        console.log("Admin Creation Failed:", error.message)
    } finally {
        await mongoose.disconnect()
    }
}

createAdmin()
