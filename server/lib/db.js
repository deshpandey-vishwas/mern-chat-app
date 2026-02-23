import mongoose from "mongoose";

export const connectDatabase = async () => {
    try {
        await mongoose.connect(`${process.env.MONGO_URI}/chat-app`);
        console.log('Database connected');
    } catch (error) {
        console.log(error.message);
    }
}