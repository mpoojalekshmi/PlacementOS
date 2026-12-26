import Task from "../models/Task.js";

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
    console.error("Task error:", error.name);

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
            message: "Task changed. Please retry."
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
        message: "Task not found"
    });
};

const round = (value) => {
    return Number(value.toFixed(2));
};

// CREATE TASK
export const createTask = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const data = matchedData(req, {
            locations: ["body"]
        });

        const task = await Task.create({
            ...data,
            user: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL TASKS
export const getTasks = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            category,
            priority,
            status,
            page = 1,
            limit = 10
        } = matchedData(req, {
            locations: ["query"]
        });

        const filter = {
            user: req.user._id
        };

        if (category) filter.category = category;
        if (priority) filter.priority = priority;
        if (status) filter.status = status;

        const [tasks, total] = await Promise.all([
            Task.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Task.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: tasks.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            tasks
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE TASK
export const getTaskById = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) return notFound(res);

        return res.status(200).json({
            success: true,
            task
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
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

        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) return notFound(res);

        Object.assign(task, updates);

        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE TASK
export const deleteTask = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) return notFound(res);

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// COMPLETE TASK
export const completeTask = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const data = matchedData(req, {
            locations: ["body"]
        });

        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) return notFound(res);

        if (task.status === "Completed") {
            return res.status(200).json({
                success: true,
                message: "Task already completed",
                task
            });
        }

        task.status = "Completed";

        if (data.actualMinutes !== undefined) {
            task.actualMinutes = data.actualMinutes;
        }

        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task completed successfully",
            task
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET OVERDUE TASKS
export const getOverdueTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user._id,

            status: {
                $ne: "Completed"
            },

            dueDate: {
                $ne: null,
                $lt: new Date()
            }
        }).sort({
            dueDate: 1
        });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET DAILY STUDY SCHEDULE
export const getStudySchedule = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const data = matchedData(req, {
            locations: ["query"]
        });

        // Get today's date in Indian Standard Time
        const today = new Date(
            Date.now() + 330 * 60000
        ).toISOString().slice(0, 10);

        const date = data.date || today;

        const startOfDay = new Date(
            `${date}T00:00:00+05:30`
        );

        const endOfDay = new Date(
            startOfDay.getTime() + 24 * 60 * 60 * 1000
        );

        const tasks = await Task.find({
            user: req.user._id,

            scheduledStart: {
                $ne: null,
                $lt: endOfDay
            },

            scheduledEnd: {
                $ne: null,
                $gt: startOfDay
            }
        }).sort({
            scheduledStart: 1
        });

        const plannedMinutes = tasks.reduce(
            (total, task) => {
                const start = Math.max(
                    task.scheduledStart.getTime(),
                    startOfDay.getTime()
                );

                const end = Math.min(
                    task.scheduledEnd.getTime(),
                    endOfDay.getTime()
                );

                return total + (end - start) / 60000;
            },
            0
        );

        return res.status(200).json({
            success: true,
            date,
            timezone: "Asia/Kolkata",
            count: tasks.length,
            plannedMinutes: round(plannedMinutes),
            plannedHours: round(plannedMinutes / 60),
            tasks
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET PRODUCTIVITY STATISTICS
export const getTaskStats = async (req, res) => {
    try {
        const now = new Date();

        const [result] = await Task.aggregate([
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

                                totalTasks: {
                                    $sum: 1
                                },

                                completed: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Completed"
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

                                overdue: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $and: [
                                                    {
                                                        $ne: [
                                                            "$status",
                                                            "Completed"
                                                        ]
                                                    },
                                                    {
                                                        $ne: [
                                                            "$dueDate",
                                                            null
                                                        ]
                                                    },
                                                    {
                                                        $lt: [
                                                            "$dueDate",
                                                            now
                                                        ]
                                                    }
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                estimatedMinutes: {
                                    $sum: "$estimatedMinutes"
                                },

                                actualMinutes: {
                                    $sum: "$actualMinutes"
                                }
                            }
                        }
                    ],

                    categoryWise: [
                        {
                            $group: {
                                _id: "$category",

                                totalTasks: {
                                    $sum: 1
                                },

                                completed: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Completed"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                actualMinutes: {
                                    $sum: "$actualMinutes"
                                }
                            }
                        },
                        {
                            $sort: { _id: 1 }
                        }
                    ],

                    priorityWise: [
                        {
                            $group: {
                                _id: "$priority",

                                totalTasks: {
                                    $sum: 1
                                },

                                completed: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$status",
                                                    "Completed"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                }
                            }
                        }
                    ],

                    completionHistory: [
                        {
                            $match: {
                                status: "Completed",
                                completedAt: {
                                    $ne: null
                                }
                            }
                        },

                        {
                            $group: {
                                _id: {
                                    $dateToString: {
                                        format: "%Y-%m-%d",
                                        date: "$completedAt",
                                        timezone: "Asia/Kolkata"
                                    }
                                },

                                completedTasks: {
                                    $sum: 1
                                },

                                actualMinutes: {
                                    $sum: "$actualMinutes"
                                }
                            }
                        },

                        {
                            $sort: { _id: -1 }
                        },

                        {
                            $limit: 30
                        },

                        {
                            $sort: { _id: 1 }
                        }
                    ]
                }
            }
        ]);

        const overview = result.overview[0] || {
            totalTasks: 0,
            completed: 0,
            pending: 0,
            inProgress: 0,
            overdue: 0,
            estimatedMinutes: 0,
            actualMinutes: 0
        };

        delete overview._id;

        overview.completionRate =
            overview.totalTasks === 0
                ? 0
                : round(
                    overview.completed /
                    overview.totalTasks * 100
                );

        overview.estimatedHours = round(
            overview.estimatedMinutes / 60
        );

        overview.actualHours = round(
            overview.actualMinutes / 60
        );

        const categoryWise = result.categoryWise.map(
            ({ _id, ...data }) => ({
                category: _id,
                ...data,
                completionRate: round(
                    data.completed /
                    data.totalTasks * 100
                )
            })
        );

        const priorityWise = result.priorityWise.map(
            ({ _id, ...data }) => ({
                priority: _id,
                ...data,
                completionRate: round(
                    data.completed /
                    data.totalTasks * 100
                )
            })
        );

        const completionHistory =
            result.completionHistory.map(
                ({ _id, ...data }) => ({
                    date: _id,
                    ...data
                })
            );

        return res.status(200).json({
            success: true,
            overview,
            categoryWise,
            priorityWise,
            completionHistory
        });

    } catch (error) {
        return handleError(res, error);
    }
};
