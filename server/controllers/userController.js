import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from 'bcryptjs'

// Signup a new user
export const signup = async (req, res) => {
    const { fullName, email, password, bio } = req.body;
    try {

        if (!fullName, !email, !password, !bio) {
            return res.status(400).json({
                success: false,
                message: "Missing Details! All fields are required."
            })
        }

        const user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({
                success: false,
                message: "Account already exists"
            })
        }


        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            bio
        })


        // genrate a token for this user
        const token = generateToken(newUser._id);


        return res.status(201).json({
            success: true,
            userData: {
                _id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                bio: newUser.bio,
                profilePic: newUser.profilePic
            },
            token,
            message: "Account Created Successfully"
        })


    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: `Internal Server Error: ${error.message}`
        })
    }
}


// login a user already exist
export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email, !password) {
            return res.status(400).json({
                success: false,
                message: "Missing Details! All fields are required."
            })
        }

        // CHECK: is user exist with this credentials
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            })
        }

        const isPasswordMatched = bcrypt.compare(password, user.password);


        if (!isPasswordMatched) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            })
        }


        // generate a token for this user
        const token = generateToken(user._id);


        return res.status(200).json({
            success: true,
            userData: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                bio: user.bio,
                profilePic: user.profilePic
            },
            token,
            message: "Login Successfully"
        })


    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: `Internal Server Error: ${error.message}`
        })
    }
}


// Controller to check if user is authenticated
export const checkAuth = (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user
    })
}

// update user profile details
export const updateProfile = async (req, res) => {
    try {
        const { profilePic, bio, fullName } = req.body;
        const userId = req.user._id;

        let updatedUser;

        if (!profilePic) {
            updatedUser = await User.findByIdAndUpdate(userId, { bio, fullName }, { new: true })
        } else {
            const upload = await cloudinary.uploader.upload(profilePic);

            updatedUser = await User.findByIdAndUpdate(userId, { profilePic: upload.secure_url, bio, fullName }, { new: true });

        }


        return res.status(200).json({
            success: true,
            user: updatedUser
        })


    } catch (error) {
        console.log(error.message);
        
        return res.status(500).json({
            success: false,
            message: `Internal Server Error: ${error.message}`
        })
    }
}