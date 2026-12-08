const express = require('express')
const router = express.Router()

const userController = require('../Controller/userController')
const jwtMiddleware = require('../Middlewares/jwtMiddlewares')
const roleMiddleware = require('../Middlewares/roleMiddlewares')

// User Registration
router.post('/register',userController.register)
// user login
router.post('/login', userController.userLogin)
// User Profile
router.get('/profile',jwtMiddleware,userController.getUserProfile)
// Admin Test
router.get('/admin', jwtMiddleware, roleMiddleware('admin'), userController.adminTest)
// Organizer Registration
router.post('/organizer/register', userController.organizerRegister)

// View Pending Organizers
router.get('/admin/organizers/pending',jwtMiddleware,roleMiddleware('admin'),userController.getPendingOrganizers)
// Verify Organizer
router.put('/admin/organizer/verify/:id',jwtMiddleware,roleMiddleware('admin'),userController.verifyOrganizer)
// Get All Users
router.get('/admin/users', jwtMiddleware, roleMiddleware('admin'), userController.getAllUsers)
// Get All Organizers
router.get('/admin/organizers', jwtMiddleware, roleMiddleware('admin'), userController.getAllOrganizers)
// Delete User
router.delete('/admin/user/delete/:id', jwtMiddleware, roleMiddleware('admin'), userController.deleteUser)
// Delete Organizer
// Admin - Get All Activities
router.delete('/admin/organizer/delete/:id', jwtMiddleware, roleMiddleware('admin'), userController.deleteOrganizer)
// Admin Dashboard Summary
router.get('/admin/dashboard',jwtMiddleware,roleMiddleware('admin'),userController.getDashboardSummary)
// Update Organizer Profile
router.put('/organizer/profile/update',jwtMiddleware,roleMiddleware('organizer'),userController.updateOrganizerProfile)


module.exports= router