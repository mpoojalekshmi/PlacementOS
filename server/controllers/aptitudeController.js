import AptitudeSession from "../models/AptitudeSession.js";
import {
    validationResult,
    matchedData
} from "express-validator";

const checkValidation = (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg
            }))
        });

        return false;
    }

    return true;
};

const handleError = (res, error) => {
    console.error("Aptitude error:", error.name);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            errors: Object.values(error.errors).map(
                (item) => ({
                    field: item.path,
                    message: item.message
                })
            )
        });
    }

    if (error.name === "VersionError") {
        return res.status(409).json({
            success: false,
            message: "Session changed. Please retry."
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

const notFound = (res) => {
    return res.status(404).json({
        success: false,
        message: "Practice session not found"
    });
};

const round = (value) => {
    return Number(value.toFixed(2));
};

// CREATE SESSION
export const createSession = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const data = matchedData(req, {
            locations: ["body"]
        });

        const session = await AptitudeSession.create({
            ...data,
            user: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Practice session created successfully",
            session
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL SESSIONS
export const getSessions = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            category,
            topic,
            difficulty,
            from,
            to,
            page = 1,
            limit = 10
        } = matchedData(req, {
            locations: ["query"]
        });

        if (from && to && from > to) {
            return res.status(400).json({
                success: false,
                message: "Invalid date range"
            });
        }

        const filter = {
            user: req.user._id
        };

        if (category) filter.category = category;
        if (topic) filter.topic = topic;
        if (difficulty) filter.difficulty = difficulty;

        if (from || to) {
            filter.practiceDate = {};

            if (from) {
                filter.practiceDate.$gte = from;
            }

            if (to) {
                filter.practiceDate.$lte = to;
            }
        }

        const [sessions, total] = await Promise.all([
            AptitudeSession.find(filter)
                .sort({ practiceDate: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            AptitudeSession.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: sessions.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            sessions
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE SESSION
export const getSessionById = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const session = await AptitudeSession.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!session) return notFound(res);

        return res.status(200).json({
            success: true,
            session
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE SESSION
export const updateSession = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const updates = matchedData(req, {
            locations: ["body"]
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        const session = await AptitudeSession.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!session) return notFound(res);

        Object.assign(session, updates);

        await session.save();

        return res.status(200).json({
            success: true,
            message: "Practice session updated successfully",
            session
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE SESSION
export const deleteSession = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const session = await AptitudeSession.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!session) return notFound(res);

        return res.status(200).json({
            success: true,
            message: "Practice session deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};

const groupMetrics = (groupId) => ({
    $group: {
        _id: groupId,

        sessions: {
            $sum: 1
        },

        totalQuestions: {
            $sum: "$totalQuestions"
        },

        attemptedQuestions: {
            $sum: "$attemptedQuestions"
        },

        correctAnswers: {
            $sum: "$correctAnswers"
        },

        durationMinutes: {
            $sum: "$durationMinutes"
        }
    }
});

const calculateMetrics = (data) => {
    const {
        _id,
        sessions,
        totalQuestions,
        attemptedQuestions,
        correctAnswers,
        durationMinutes
    } = data;

    return {
        group: _id,
        sessions,
        totalQuestions,
        attemptedQuestions,
        correctAnswers,

        wrongAnswers:
            attemptedQuestions - correctAnswers,

        skippedQuestions:
            totalQuestions - attemptedQuestions,

        durationMinutes,

        durationHours: round(durationMinutes / 60),

        accuracy: attemptedQuestions === 0
            ? 0
            : round(
                correctAnswers /
                attemptedQuestions *
                100
            ),

        attemptRate: totalQuestions === 0
            ? 0
            : round(
                attemptedQuestions /
                totalQuestions *
                100
            ),

        averageTimeSeconds: attemptedQuestions === 0
            ? 0
            : round(
                durationMinutes * 60 /
                attemptedQuestions
            )
    };
};

// GET APTITUDE STATISTICS
export const getAptitudeStats = async (req, res) => {
    try {
        const [result] = await AptitudeSession.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },
            {
                $facet: {
                    overview: [
                        groupMetrics(null)
                    ],

                    categoryWise: [
                        groupMetrics("$category"),
                        {
                            $sort: { _id: 1 }
                        }
                    ],

                    topicWise: [
                        groupMetrics({
                            category: "$category",
                            topic: "$topic"
                        }),
                        {
                            $sort: {
                                "_id.category": 1,
                                "_id.topic": 1
                            }
                        }
                    ],

                    difficultyWise: [
                        groupMetrics("$difficulty"),
                        {
                            $sort: { _id: 1 }
                        }
                    ]
                }
            }
        ]);

        const overviewData = result.overview[0] || {
            _id: null,
            sessions: 0,
            totalQuestions: 0,
            attemptedQuestions: 0,
            correctAnswers: 0,
            durationMinutes: 0
        };

        const {
            group,
            ...overview
        } = calculateMetrics(overviewData);

        return res.status(200).json({
            success: true,

            overview,

            categoryWise:
                result.categoryWise.map(calculateMetrics),

            topicWise:
                result.topicWise.map(calculateMetrics),

            difficultyWise:
                result.difficultyWise.map(calculateMetrics)
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET WEAK TOPICS
export const getWeakTopics = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            threshold = 60,
            minAttempts = 10
        } = matchedData(req, {
            locations: ["query"]
        });

        const results = await AptitudeSession.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },

            groupMetrics({
                category: "$category",
                topic: "$topic"
            })
        ]);

        const topicStats = results.map(calculateMetrics);

        const weakTopics = topicStats
            .filter((topic) => {
                return (
                    topic.attemptedQuestions >= minAttempts &&
                    topic.correctAnswers * 100 <
                        threshold * topic.attemptedQuestions
                );
            })
            .sort((a, b) => {
                return a.accuracy - b.accuracy;
            });

        const insufficientData = topicStats.filter(
            (topic) => topic.attemptedQuestions < minAttempts
        );

        return res.status(200).json({
            success: true,
            threshold,
            minAttempts,
            count: weakTopics.length,
            weakTopics,
            insufficientData
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET DAILY PRACTICE HISTORY
export const getPracticeHistory = async (req, res) => {
    try {
        const results = await AptitudeSession.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },

            groupMetrics({
                $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$practiceDate",
                    timezone: "Asia/Kolkata"
                }
            }),

            {
                $sort: {
                    _id: -1
                }
            },

            {
                $limit: 90
            },

            {
                $sort: {
                    _id: 1
                }
            }
        ]);

        const history = results.map((item) => {
            const {
                group,
                ...metrics
            } = calculateMetrics(item);

            return {
                date: group,
                ...metrics
            };
        });

        return res.status(200).json({
            success: true,
            count: history.length,
            history
        });

    } catch (error) {
        return handleError(res, error);
    }
};
