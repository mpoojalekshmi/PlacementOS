import mongoose from "mongoose";

export const taskCategories = [
    "DSA",
    "Aptitude",
    "Development",
    "Core CS",
    "Interview",
    "Communication",
    "Job Application",
    "Revision",
    "Other"
];

export const taskPriorities = [
    "Low",
    "Medium",
    "High"
];

export const taskStatuses = [
    "Pending",
    "In Progress",
    "Completed"
];

const taskSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 200
        },

        description: {
            type: String,
            trim: true,
            maxlength: 3000,
            default: ""
        },

        category: {
            type: String,
            enum: taskCategories,
            required: true
        },

        priority: {
            type: String,
            enum: taskPriorities,
            default: "Medium"
        },

        status: {
            type: String,
            enum: taskStatuses,
            default: "Pending"
        },

        scheduledStart: {
            type: Date,
            default: null
        },

        scheduledEnd: {
            type: Date,
            default: null
        },

        dueDate: {
            type: Date,
            default: null
        },

        estimatedMinutes: {
            type: Number,
            min: 0,
            max: 10080,
            validate: Number.isInteger,
            default: 0
        },

        actualMinutes: {
            type: Number,
            min: 0,
            max: 10080,
            validate: Number.isInteger,
            default: 0
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
        optimisticConcurrency: true
    }
);

// Validate study schedule
taskSchema.pre("validate", function () {

    if (
        Boolean(this.scheduledStart) !==
        Boolean(this.scheduledEnd)
    ) {
        this.invalidate(
            "scheduledEnd",
            "Both scheduled start and end are required"
        );
    }

    if (
        this.scheduledStart &&
        this.scheduledEnd &&
        this.scheduledEnd <= this.scheduledStart
    ) {
        this.invalidate(
            "scheduledEnd",
            "Scheduled end must be after scheduled start"
        );
    }

    if (
        this.scheduledEnd &&
        this.dueDate &&
        this.scheduledEnd > this.dueDate
    ) {
        this.invalidate(
            "dueDate",
            "Deadline cannot be before scheduled end"
        );
    }

    // Automatically manage completion timestamp
    if (this.status === "Completed") {
        if (!this.completedAt) {
            this.completedAt = new Date();
        }
    } else {
        this.completedAt = null;
    }
});

// Calculate overdue status
taskSchema.virtual("isOverdue").get(function () {
    return Boolean(
        this.dueDate &&
        this.status !== "Completed" &&
        this.dueDate < new Date()
    );
});

// Calculate scheduled study duration
taskSchema.virtual("scheduledMinutes").get(function () {
    if (!this.scheduledStart || !this.scheduledEnd) {
        return 0;
    }

    return (
        this.scheduledEnd - this.scheduledStart
    ) / 60000;
});

// Indexes
taskSchema.index({
    user: 1,
    status: 1,
    dueDate: 1
});

taskSchema.index({
    user: 1,
    scheduledStart: 1
});

taskSchema.index({
    user: 1,
    completedAt: -1
});

const Task = mongoose.model("Task", taskSchema);

export default Task;
