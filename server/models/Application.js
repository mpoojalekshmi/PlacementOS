import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        company: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        role: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        location: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },

        jobType: {
            type: String,
            enum: [
                "Full-time",
                "Internship",
                "Part-time",
                "Contract"
            ],
            default: "Full-time"
        },

        status: {
            type: String,
            enum: [
                "Wishlist",
                "Applied",
                "Shortlisted",
                "Assessment",
                "Interview",
                "Offered",
                "Rejected",
                "Withdrawn"
            ],
            default: "Applied"
        },

        appliedDate: {
            type: Date,
            default: Date.now
        },

        deadline: {
            type: Date,
            default: null
        },

        interviewDate: {
            type: Date,
            default: null
        },

        salary: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },

        jobLink: {
            type: String,
            trim: true,
            maxlength: 2048,
            default: ""
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

applicationSchema.index({
    user: 1,
    createdAt: -1
});

const Application = mongoose.model(
    "Application",
    applicationSchema
);

export default Application;
