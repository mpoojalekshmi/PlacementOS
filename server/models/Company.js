
import mongoose from "mongoose";

export const priorities = [
    "Low", "Medium", "High"
];

export const roundStatuses = [
    "Not Started", "Preparing", "Ready"
];

export const questionCategories = [
    "DSA",
    "Aptitude",
    "Technical",
    "HR",
    "System Design",
    "Communication",
    "Other"
];

export const difficulties = [
    "Easy", "Medium", "Hard"
];

// Recruitment round schema
const roundSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },

    order: {
        type: Number,
        required: true,
        min: 1,
        max: 100,
        validate: Number.isInteger
    },

    description: {
        type: String,
        maxlength: 2000,
        default: ""
    },

    status: {
        type: String,
        enum: roundStatuses,
        default: "Not Started"
    }
});

// Interview question schema
const questionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    answer: {
        type: String,
        maxlength: 10000,
        default: ""
    },

    category: {
        type: String,
        enum: questionCategories,
        required: true
    },

    difficulty: {
        type: String,
        enum: difficulties,
        default: "Medium"
    },

    isPractised: {
        type: Boolean,
        default: false
    },

    practisedAt: {
        type: Date,
        default: null
    }
});

// Preparation checklist schema
const checklistSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },

    isCompleted: {
        type: Boolean,
        default: false
    },

    completedAt: {
        type: Date,
        default: null
    }
});

// Main company schema
const companySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 150
        },

        role: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        website: {
            type: String,
            maxlength: 500,
            default: ""
        },

        location: {
            type: String,
            maxlength: 200,
            default: ""
        },

        description: {
            type: String,
            maxlength: 3000,
            default: ""
        },

        eligibility: {
            type: String,
            maxlength: 2000,
            default: ""
        },

        expectedPackage: {
            type: String,
            maxlength: 200,
            default: ""
        },

        priority: {
            type: String,
            enum: priorities,
            default: "Medium"
        },

        targetDate: {
            type: Date,
            default: null
        },

        notes: {
            type: String,
            maxlength: 5000,
            default: ""
        },

        rounds: {
            type: [roundSchema],
            default: [],
            validate: {
                validator: value => value.length <= 30,
                message: "Maximum 30 recruitment rounds"
            }
        },

        questions: {
            type: [questionSchema],
            default: [],
            validate: {
                validator: value => value.length <= 200,
                message: "Maximum 200 interview questions"
            }
        },

        checklist: {
            type: [checklistSchema],
            default: [],
            validate: {
                validator: value => value.length <= 200,
                message: "Maximum 200 checklist items"
            }
        }
    },
    {
        timestamps: true,
        optimisticConcurrency: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Automatically manage completion timestamps
companySchema.pre("validate", function () {
    for (const item of this.checklist) {
        if (item.isCompleted) {
            item.completedAt =
                item.completedAt || new Date();
        } else {
            item.completedAt = null;
        }
    }

    for (const question of this.questions) {
        if (question.isPractised) {
            question.practisedAt =
                question.practisedAt || new Date();
        } else {
            question.practisedAt = null;
        }
    }
});

// Calculate preparation progress
companySchema.virtual("progress").get(function () {
    const totalRounds = this.rounds.length;

    const readyRounds = this.rounds.filter(
        round => round.status === "Ready"
    ).length;

    const totalQuestions = this.questions.length;

    const practisedQuestions = this.questions.filter(
        question => question.isPractised
    ).length;

    const totalChecklist = this.checklist.length;

    const completedChecklist = this.checklist.filter(
        item => item.isCompleted
    ).length;

    const percentage = (completed, total) =>
        total === 0
            ? 0
            : Number(
                (completed / total * 100).toFixed(2)
            );

    const totalItems =
        totalRounds +
        totalQuestions +
        totalChecklist;

    const completedItems =
        readyRounds +
        practisedQuestions +
        completedChecklist;

    return {
        totalRounds,
        readyRounds,
        roundProgress: percentage(
            readyRounds, totalRounds
        ),

        totalQuestions,
        practisedQuestions,
        questionProgress: percentage(
            practisedQuestions, totalQuestions
        ),

        totalChecklist,
        completedChecklist,
        checklistProgress: percentage(
            completedChecklist, totalChecklist
        ),

        totalItems,
        completedItems,
        overallProgress: percentage(
            completedItems, totalItems
        )
    };
});

// Database indexes
companySchema.index({
    user: 1,
    createdAt: -1
});

companySchema.index({
    user: 1,
    priority: 1
});

const Company = mongoose.model(
    "Company",
    companySchema
);

export default Company;
