import mongoose from "mongoose";

export const categoryTopics = {
    "Quantitative Aptitude": [
        "Number System",
        "Remainders",
        "Unit Digit",
        "Percentages",
        "Averages",
        "Profit and Loss",
        "Ratio and Proportion",
        "Time and Work",
        "Pipes and Cisterns",
        "Time Speed Distance",
        "Simple Interest",
        "Compound Interest",
        "Probability",
        "Permutations and Combinations",
        "Mixtures and Alligations",
        "HCF and LCM",
        "Mensuration",
        "Data Interpretation",
        "Other"
    ],

    "Logical Reasoning": [
        "Blood Relations",
        "Coding Decoding",
        "Number Series",
        "Direction Sense",
        "Seating Arrangement",
        "Syllogism",
        "Puzzles",
        "Analogies",
        "Data Sufficiency",
        "Other"
    ],

    "Verbal Ability": [
        "Grammar",
        "Synonyms",
        "Antonyms",
        "Idioms",
        "Reading Comprehension",
        "Sentence Correction",
        "Para Jumbles",
        "Vocabulary",
        "Other"
    ]
};

export const categories = Object.keys(categoryTopics);

export const topics = [
    ...new Set(Object.values(categoryTopics).flat())
];

export const difficulties = [
    "Easy",
    "Medium",
    "Hard",
    "Mixed"
];

const aptitudeSessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            enum: categories,
            required: true
        },

        topic: {
            type: String,
            enum: topics,
            required: true
        },

        difficulty: {
            type: String,
            enum: difficulties,
            default: "Mixed"
        },

        totalQuestions: {
            type: Number,
            required: true,
            min: 1,
            max: 10000,
            validate: Number.isInteger
        },

        attemptedQuestions: {
            type: Number,
            required: true,
            min: 0,
            max: 10000,
            validate: Number.isInteger
        },

        correctAnswers: {
            type: Number,
            required: true,
            min: 0,
            max: 10000,
            validate: Number.isInteger
        },

        durationMinutes: {
            type: Number,
            required: true,
            min: 1,
            max: 1440,
            validate: Number.isInteger
        },

        practiceDate: {
            type: Date,
            default: Date.now
        },

        source: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ""
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 5000,
            default: ""
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
        optimisticConcurrency: true
    }
);

// Validate relationships between fields
aptitudeSessionSchema.pre("validate", function () {
    if (
        !categoryTopics[this.category]?.includes(this.topic)
    ) {
        this.invalidate(
            "topic",
            "Topic does not belong to the selected category"
        );
    }

    if (this.attemptedQuestions > this.totalQuestions) {
        this.invalidate(
            "attemptedQuestions",
            "Attempted questions cannot exceed total questions"
        );
    }

    if (this.correctAnswers > this.attemptedQuestions) {
        this.invalidate(
            "correctAnswers",
            "Correct answers cannot exceed attempted questions"
        );
    }

    if (this.practiceDate > new Date()) {
        this.invalidate(
            "practiceDate",
            "Practice date cannot be in the future"
        );
    }
});

// Calculate wrong answers
aptitudeSessionSchema.virtual("wrongAnswers").get(function () {
    return this.attemptedQuestions - this.correctAnswers;
});

// Calculate skipped questions
aptitudeSessionSchema.virtual("skippedQuestions").get(function () {
    return this.totalQuestions - this.attemptedQuestions;
});

// Calculate accuracy
aptitudeSessionSchema.virtual("accuracy").get(function () {
    if (this.attemptedQuestions === 0) return 0;

    return Number(
        (
            this.correctAnswers /
            this.attemptedQuestions *
            100
        ).toFixed(2)
    );
});

// Calculate average time per attempted question
aptitudeSessionSchema.virtual("averageTimeSeconds").get(function () {
    if (this.attemptedQuestions === 0) return 0;

    return Number(
        (
            this.durationMinutes * 60 /
            this.attemptedQuestions
        ).toFixed(2)
    );
});

// Indexes
aptitudeSessionSchema.index({
    user: 1,
    practiceDate: -1
});

aptitudeSessionSchema.index({
    user: 1,
    category: 1,
    topic: 1
});

const AptitudeSession = mongoose.model(
    "AptitudeSession",
    aptitudeSessionSchema
);

export default AptitudeSession;
