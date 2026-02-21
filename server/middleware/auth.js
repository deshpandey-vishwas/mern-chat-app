import jwt from 'jsonwebtoken'
import User from '../models/User.js';

// Middleware to protect routes

export const protectRoute = async (req, res, next) => {
    try {
        const token = req.headers.token;

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "Token Not Found"
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.userId).select("-password")

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            })
        }

        req.user = user;
        
        next()
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: `Internal Server Error: ${error.message}`
        })
    }
}