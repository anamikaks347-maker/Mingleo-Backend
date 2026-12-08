
const express = require('express')
const router = express.Router()

const postController = require('../Controller/postController')
const jwtMiddleware = require('../Middlewares/jwtMiddlewares')
const roleMiddleware = require('../Middlewares/roleMiddlewares')

// Create Post
router.post('/post/add', jwtMiddleware, roleMiddleware('user'), postController.createPost)

// Get All Posts
router.get('/posts', jwtMiddleware, postController.getAllPosts)

// Delete Own Post
router.delete('/post/delete/:id', jwtMiddleware, roleMiddleware('user'), postController.deletePost)

// Like / Unlike Post
router.put('/post/like/:id', jwtMiddleware, roleMiddleware('user'), postController.toggleLike)

// Add Comment
router.post('/post/comment/:id', jwtMiddleware, roleMiddleware('user'), postController.addComment)

module.exports = router
