const roleMiddleware = (role) => {
    return (req, res, next) => {

        console.log("Token Role:", req.payload.role)
        console.log("Required Role:", role)

        if (req.payload.role !== role) {
            return res.status(403).json({
                msg: "Access Denied"
            })
        }

        next()
    }
}

module.exports = roleMiddleware