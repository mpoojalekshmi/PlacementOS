import mongoose from "mongoose";

export const topics = [
    "Arrays",
    "Strings",
    "Hashing",
    "Sorting",
    "Binary Search",
    "Linked List",
    "Stack",
    "Queue",
    "Recursion",
    "Backtracking",
    "Trees",
    "BST",
    "Heap",
    "Graphs",
    "Dynamic Programming",
    "Greedy",
    "Sliding Window",
    "Two Pointers",
    "Bit Manipulation",
    "Trie",
    "Math",
    "Other"
];

export const difficulties = [
    "Easy",
    "Medium",
    "Hard"
];

export const statuses = [
    "Pending",
    "In Progress",
    "Solved"
];

export const platforms = [
    "LeetCode",
    "GeeksforGeeks",
    "HackerRank",
    "CodeChef",
    "Codeforces",
    "Other"
];

const problemSchema = new mongoose.Schema(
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
            maxlength: 200
        },

        topic: {
            type: String,
            enum: topics,
            required: true
        },

        difficulty: {
            type: String,
            enum: difficulties,
            required: true
        },

        platform: {
            type: String,
            enum: platforms,
            default: "LeetCode"
        },

        problemLink: {
            type: String,
            trim: true,
            maxlength: 2048,
            default: ""
        },

        status: {
            type: String,
            enum: statuses,
            default: "Pending"
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 5000,
            default: ""
        },

        timeComplexity: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },

        spaceComplexity: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },

        solvedAt: {
            type: Date,
            default: null
        },

        revisionRequired: {
            type: Boolean,
            default: false
        },

        revisionCount: {
            type: Number,
            default: 0,
            min: 0
        },

        lastRevisedAt: {
            type: Date,
            default: null
        },

        nextRevisionAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

problemSchema.index({
    user: 1,
    createdAt: -1
});

problemSchema.index({
    user: 1,
    topic: 1,
    status: 1
});

problemSchema.index({
    user: 1,
    revisionRequired: 1,
    nextRevisionAt: 1
});

const Problem = mongoose.model(
    "Problem",
    problemSchema
);

export default Problem;
