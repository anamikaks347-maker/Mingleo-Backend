
const express = require('express')
const router = express.Router()

router.get('/', (req, res) => {
    res.send("Welcome to Mingleo Backend")
})

module.exports = router
