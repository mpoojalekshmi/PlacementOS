import mongoose from "mongoose";

const connectDB = async () => {
    await mongoose.connect(
        process.env.MONGO_URI,
        {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize: 10,
            minPoolSize: 0
        }
    );

    console.log("MongoDB connected successfully");
};

export default connectDB;