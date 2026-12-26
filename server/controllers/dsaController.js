import Problem from "../models/Problem.js";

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
    console.error("DSA error:", error.name);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid problem data"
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
        message: "Problem not found"
    });
};

// CREATE PROBLEM
export const createProblem = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const data = matchedData(req, {
            locations: ["body"]
        });

        const problem = await Problem.create({
            ...data,
            user: req.user._id,
            solvedAt: data.status === "Solved"
                ? new Date()
                : null
        });

        return res.status(201).json({
            success: true,
            message: "Problem added successfully",
            problem
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL PROBLEMS
export const getProblems = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            topic,
            difficulty,
            status,
            platform,
            revisionRequired,
            search,
            page = 1,
            limit = 10
        } = matchedData(req, {
            locations: ["query"]
        });

        const filter = {
            user: req.user._id
        };

        if (topic) filter.topic = topic;

        if (difficulty) {
            filter.difficulty = difficulty;
        }

        if (status) filter.status = status;

        if (platform) filter.platform = platform;

        if (revisionRequired !== undefined) {
            filter.revisionRequired = revisionRequired;
        }

        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.title = {
                $regex: escapedSearch,
                $options: "i"
            };
        }

        const [problems, total] = await Promise.all([
            Problem.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Problem.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: problems.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            problems
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE PROBLEM
export const getProblemById = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const problem = await Problem.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!problem) return notFound(res);

        return res.status(200).json({
            success: true,
            problem
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE PROBLEM
export const updateProblem = async (req, res) => {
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

        const problem = await Problem.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!problem) return notFound(res);

        // Automatically manage solved date
        if (updates.status === "Solved") {
            if (!problem.solvedAt) {
                updates.solvedAt = new Date();
            }
        } else if (updates.status !== undefined) {
            updates.solvedAt = null;
        }

        Object.assign(problem, updates);

        await problem.save();

        return res.status(200).json({
            success: true,
            message: "Problem updated successfully",
            problem
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE PROBLEM
export const deleteProblem = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const problem = await Problem.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!problem) return notFound(res);

        return res.status(200).json({
            success: true,
            message: "Problem deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// COMPLETE REVISION
export const completeRevision = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const { nextRevisionAt = null } = matchedData(
            req,
            { locations: ["body"] }
        );

        const now = new Date();

        if (nextRevisionAt && nextRevisionAt <= now) {
            return res.status(400).json({
                success: false,
                message: "Next revision must be in the future"
            });
        }

        const problem = await Problem.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id,
                status: "Solved"
            },
            {
                $inc: {
                    revisionCount: 1
                },
                $set: {
                    lastRevisedAt: now,
                    revisionRequired: Boolean(nextRevisionAt),
                    nextRevisionAt
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!problem) {
            const existingProblem = await Problem.findOne({
                _id: req.params.id,
                user: req.user._id
            });

            if (!existingProblem) return notFound(res);

            return res.status(400).json({
                success: false,
                message: "Solve the problem before revising it"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Revision completed successfully",
            problem
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET DUE REVISIONS
export const getDueRevisions = async (req, res) => {
    try {
        const filter = {
            user: req.user._id,
            status: "Solved",
            revisionRequired: true,
            $or: [
                {
                    nextRevisionAt: {
                        $lte: new Date()
                    }
                },
                {
                    nextRevisionAt: null
                }
            ]
        };

        const [problems, total] = await Promise.all([
            Problem.find(filter)
                .sort({ nextRevisionAt: 1, _id: 1 })
                .limit(100),

            Problem.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: problems.length,
            total,
            problems
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET DSA STATISTICS
export const getDSAStats = async (req, res) => {
    try {
        const [result] = await Problem.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },
            {
                $facet: {
                    overview: [
                        {
                            $group: {
                                _id: null,

                                total: { $sum: 1 },

                                solved: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Solved"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                inProgress: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "In Progress"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                pending: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Pending"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                revisionPending: {
                                    $sum: {
                                        $cond: [
                                            "$revisionRequired",
                                            1,
                                            0
                                        ]
                                    }
                                },

                                totalRevisions: {
                                    $sum: "$revisionCount"
                                }
                            }
                        },
                        {
                            $project: {
                                _id: 0
                            }
                        }
                    ],

                    difficultyWise: [
                        {
                            $group: {
                                _id: "$difficulty",

                                total: { $sum: 1 },

                                solved: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Solved"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                }
                            }
                        },
                        {
                            $sort: { _id: 1 }
                        }
                    ],

                    topicWise: [
                        {
                            $group: {
                                _id: "$topic",

                                total: { $sum: 1 },

                                solved: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Solved"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                }
                            }
                        },
                        {
                            $sort: { _id: 1 }
                        }
                    ]
                }
            }
        ]);

        const overview = result.overview[0] || {
            total: 0,
            solved: 0,
            inProgress: 0,
            pending: 0,
            revisionPending: 0,
            totalRevisions: 0
        };

        const completionPercentage =
            overview.total === 0
                ? 0
                : Math.round(
                    (overview.solved / overview.total) * 100
                );

        return res.status(200).json({
            success: true,
            overview: {
                ...overview,
                completionPercentage
            },
            difficultyWise: result.difficultyWise,
            topicWise: result.topicWise
        });

    } catch (error) {
        return handleError(res, error);
    }
};
