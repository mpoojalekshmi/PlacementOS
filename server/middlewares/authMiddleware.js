
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

export const protect = async (
    req,
    res,
    next
) => {
    const authHeader =
        req.headers.authorization;

    const match = authHeader?.match(
        /^Bearer\s+(\S+)$/i
    );

    if (!match) {
        return res.status(401).json({
            success: false,
            message: "Access denied. No valid token provided"
        });
    }

    const token = match[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer: "placementos-api",
                audience: "placementos-client"
            }
        );

        if (
            typeof decoded !== "object" ||
            typeof decoded.id !== "string" ||
            !mongoose.isObjectIdOrHexString(decoded.id) ||
            !Number.isInteger(decoded.tokenVersion) ||
            decoded.tokenVersion < 0
        ) {
            throw new Error("Invalid token payload");
        }

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    try {
        const user = await User.findById(
            decoded.id
        ).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        const currentVersion =
            user.tokenVersion ?? 0;

        if (
            decoded.tokenVersion !==
            currentVersion
        ) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please log in again."
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error(
            "Authentication failed:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
