
const jwt = require('jsonwebtoken')

const jwtMiddleware = (req, res, next) => {
    console.log("Inside JWT-Middleware")

    try {
        const authHeader = req.headers.authorization

        if (!authHeader) {
            return res.status(401).json({
                msg: "Authorization token is missing"
            })
        }

        const token = authHeader.split(' ')[1]

        if (!token) {
            return res.status(401).json({
                msg: "Invalid authorization format"
            })
        }

        const jwtResponse = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        req.payload = jwtResponse

        next()

    } catch (err) {
        console.log(err.message)

        return res.status(401).json({
            msg: "Invalid or expired token"
        })
    }
}

module.exports = jwtMiddleware
