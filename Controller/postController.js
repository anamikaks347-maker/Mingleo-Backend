
const posts = require('../Models/postModel')
const users = require('../Models/userModel')
const activities = require('../Models/activityModel')

// Create Post
exports.createPost = async (req, res) => {
    try {
        const user = await users.findOne({
            email: req.payload.userMail,
            role: 'user'
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const { activityId, content } = req.body

        if (!activityId || !content?.trim()) {
            return res.status(400).json("Activity and Content Required")
        }

        const activity = await activities.findById(activityId)

        if (!activity) {
            return res.status(404).json("Activity Not Found")
        }

        const newPost = new posts({
            userId: user._id,
            activityId,
            content
        })

        await newPost.save()

        res.status(201).json("Post Created Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Get All Posts
exports.getAllPosts = async (req, res) => {
    try {
        const allPosts = await posts.find()
            .populate('userId', 'username')
            .populate('activityId', 'title location district')
            .populate('comments.userId', 'username')
            .sort({ createdAt: -1 })

        res.status(200).json(allPosts)

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Delete Own Post
exports.deletePost = async (req, res) => {
    try {
        const user = await users.findOne({
            email: req.payload.userMail,
            role: 'user'
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const deletedPost = await posts.findOneAndDelete({
            _id: req.params.id,
            userId: user._id
        })

        if (!deletedPost) {
            return res.status(404).json("Post Not Found")
        }

        res.status(200).json("Post Deleted Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Like / Unlike Post
exports.toggleLike = async (req, res) => {
    try {
        const user = await users.findOne({
            email: req.payload.userMail,
            role: 'user'
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const post = await posts.findById(req.params.id)

        if (!post) {
            return res.status(404).json("Post Not Found")
        }

        const alreadyLiked = post.likes.some(
            id => id.toString() === user._id.toString()
        )

        if (alreadyLiked) {
            post.likes.pull(user._id)
        } else {
            post.likes.push(user._id)
        }

        await post.save()

        res.status(200).json({
            message: alreadyLiked ? "Like Removed" : "Post Liked",
            totalLikes: post.likes.length
        })

    } catch (error) {
        res.status(500).json(error.message)
    }
}

// Add Comment
exports.addComment = async (req, res) => {
    try {
        const user = await users.findOne({
            email: req.payload.userMail,
            role: 'user'
        })

        if (!user) {
            return res.status(404).json("User Not Found")
        }

        const { text } = req.body

        if (!text?.trim()) {
            return res.status(400).json("Comment Required")
        }

        const post = await posts.findById(req.params.id)

        if (!post) {
            return res.status(404).json("Post Not Found")
        }

        post.comments.push({
            userId: user._id,
            text: text.trim()
        })

        await post.save()

        res.status(201).json("Comment Added Successfully")

    } catch (error) {
        res.status(500).json(error.message)
    }
}
