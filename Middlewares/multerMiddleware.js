const multer = require('multer')
const path = require('path')

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, path.join(__dirname, '../uploads'))
    },
    filename: (req, file, callback) => {
        const uniqueName = Date.now() + '-' + file.originalname.replace(/\s+/g, '-')
        callback(null, uniqueName)
    }
})

const fileFilter = (req, file, callback) => {
    if (file.mimetype.startsWith('image/')) {
        callback(null, true)
    }
    else {
        callback(new Error('Only image files are allowed'), false)
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

module.exports = upload