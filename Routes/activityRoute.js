
const express = require('express')
const router = express.Router()

const activityController = require('../Controller/activityController')
const jwtMiddleware = require('../Middlewares/jwtMiddlewares')
const roleMiddleware = require('../Middlewares/roleMiddlewares')
const upload = require('../Middlewares/multerMiddleware')


// Create Activity
router.post('/activity/add',jwtMiddleware,roleMiddleware('organizer'),upload.single('image'),activityController.createActivity)
// Get All Activities
router.get('/activities',activityController.getAllActivities)
// Get Single Activity
router.get('/activity/:id',activityController.getSingleActivity)
// Update Activity
router.put('/activity/update/:id',jwtMiddleware,roleMiddleware('organizer'),upload.single('image'),activityController.updateActivity)
// Delete Activity
router.delete('/activity/delete/:id',jwtMiddleware,roleMiddleware('organizer'),activityController.deleteActivity)
// Admin - Get All Activities
router.get('/admin/activities',jwtMiddleware,roleMiddleware('admin'),activityController.getAllActivities)
// Admin - Delete Activity
router.delete('/admin/activity/delete/:id',jwtMiddleware,roleMiddleware('admin'),activityController.adminDeleteActivity)
// Get Organizer Activities
router.get('/organizer/activities',jwtMiddleware,roleMiddleware('organizer'),activityController.getOrganizerActivities)

module.exports = router
