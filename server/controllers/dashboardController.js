
import mongoose from "mongoose";

import Application from "../models/Application.js";
import Problem from "../models/Problem.js";
import AptitudeSession from "../models/AptitudeSession.js";
import Task from "../models/Task.js";
import Company from "../models/Company.js";

import {
    roundNumber,
    percentage,
    calculateReadiness,
    groupToObject,
    getLastSevenDays
} from "../utils/dashboardUtils.js";

// Dashboard field configuration
const FIELDS = {
    problemTitle: "title",
    problemStatus: "status",
    problemSolved: "Solved",

    aptitudeAttempted: "attemptedQuestions",
    aptitudeCorrect: "correctAnswers",
    aptitudeDuration: "durationMinutes",
    aptitudeDate: "practiceDate",

    taskTitle: "title",
    taskStatus: "status",
    taskCompleted: "Completed",
    taskDeadline: "dueDate",
    taskDuration: "actualMinutes",
    taskCompletedAt: "completedAt"
};

// Convert authenticated user ID for aggregation
const getUserId = req => {
    return new mongoose.Types.ObjectId(
        String(req.user._id)
    );
};

const handleError = (res, error) => {
    console.error("Dashboard error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Unable to retrieve dashboard data"
    });
};

// Detect schema mismatches before calculating statistics
const validateSchemaFields = () => {
    const requiredFields = [
        [Problem, FIELDS.problemTitle],
        [Problem, FIELDS.problemStatus],
        [AptitudeSession, FIELDS.aptitudeAttempted],
        [AptitudeSession, FIELDS.aptitudeCorrect],
        [AptitudeSession, FIELDS.aptitudeDuration],
        [AptitudeSession, FIELDS.aptitudeDate],
        [Task, FIELDS.taskTitle],
        [Task, FIELDS.taskStatus],
        [Task, FIELDS.taskDeadline],
        [Task, FIELDS.taskDuration],
        [Task, FIELDS.taskCompletedAt]
    ];

    for (const [model, field] of requiredFields) {
        if (!model.schema.path(field)) {
            throw new Error(
                `Dashboard field mismatch: ${model.modelName}.${field}`
            );
        }
    }

    const statusFields = [
        [
            Problem,
            FIELDS.problemStatus,
            FIELDS.problemSolved
        ],
        [
            Task,
            FIELDS.taskStatus,
            FIELDS.taskCompleted
        ]
    ];

    for (const [model, field, value] of statusFields) {
        const allowed = model.schema.path(field).enumValues;

        if (allowed?.length && !allowed.includes(value)) {
            throw new Error(
                `Invalid dashboard status: ${model.modelName}.${field} = ${value}`
            );
        }
    }
};

const getApplicationAnalytics = async userId => {
    const groups = await Application.aggregate([
        {
            $match: {
                user: userId
            }
        },

        {
            $group: {
                _id: "$status",
                count: { $sum: 1 }
            }
        }
    ]);

    const statusCounts = groupToObject(groups);

    const statuses = [
        "Wishlist",
        "Applied",
        "Shortlisted",
        "Assessment",
        "Interview",
        "Offered",
        "Rejected",
        "Withdrawn"
    ];

    const byStatus = Object.fromEntries(
        statuses.map(status => [
            status,
            statusCounts[status] || 0
        ])
    );

    const total = groups.reduce(
        (sum, item) => sum + item.count,
        0
    );

    const submitted = total - byStatus.Wishlist;

    const active =
        byStatus.Applied +
        byStatus.Shortlisted +
        byStatus.Assessment +
        byStatus.Interview;

    return {
        total,
        submitted,
        active,
        wishlist: byStatus.Wishlist,
        interviews: byStatus.Interview,
        offers: byStatus.Offered,
        rejected: byStatus.Rejected,

        offerRate: percentage(
            byStatus.Offered,
            submitted
        ),

        byStatus
    };
};

const getDSAAnalytics = async userId => {
    const solvedCondition = {
        $eq: [
            `$${FIELDS.problemStatus}`,
            FIELDS.problemSolved
        ]
    };

    const [result] = await Problem.aggregate([
        {
            $match: {
                user: userId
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
                                        solvedCondition,
                                        1,
                                        0
                                    ]
                                }
                            }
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
                                        solvedCondition,
                                        1,
                                        0
                                    ]
                                }
                            }
                        }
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
                                        solvedCondition,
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
        solved: 0
    };

    const formatGroup = (items, field) =>
        items.map(item => ({
            [field]: item._id,
            total: item.total,
            solved: item.solved,
            progress: percentage(
                item.solved,
                item.total
            )
        }));

    return {
        total: overview.total,
        solved: overview.solved,

        remaining:
            overview.total - overview.solved,

        completionRate: percentage(
            overview.solved,
            overview.total
        ),

        difficultyWise: formatGroup(
            result.difficultyWise,
            "difficulty"
        ),

        topicWise: formatGroup(
            result.topicWise,
            "topic"
        )
    };
};

const getAptitudeAnalytics = async userId => {
    const [result] = await AptitudeSession.aggregate([
        {
            $match: {
                user: userId
            }
        },

        {
            $facet: {
                overview: [
                    {
                        $group: {
                            _id: null,

                            sessions: { $sum: 1 },

                            attempted: {
                                $sum: `$${FIELDS.aptitudeAttempted}`
                            },

                            correct: {
                                $sum: `$${FIELDS.aptitudeCorrect}`
                            },

                            durationMinutes: {
                                $sum: `$${FIELDS.aptitudeDuration}`
                            }
                        }
                    }
                ],

                topicWise: [
                    {
                        $group: {
                            _id: "$topic",

                            sessions: { $sum: 1 },

                            attempted: {
                                $sum: `$${FIELDS.aptitudeAttempted}`
                            },

                            correct: {
                                $sum: `$${FIELDS.aptitudeCorrect}`
                            },

                            durationMinutes: {
                                $sum: `$${FIELDS.aptitudeDuration}`
                            }
                        }
                    }
                ]
            }
        }
    ]);

    const overview = result.overview[0] || {
        sessions: 0,
        attempted: 0,
        correct: 0,
        durationMinutes: 0
    };

    const topicWise = result.topicWise.map(item => ({
        topic: item._id,
        sessions: item.sessions,
        attempted: item.attempted,
        correct: item.correct,

        accuracy: percentage(
            item.correct,
            item.attempted
        ),

        averageTimeSeconds:
            item.attempted === 0
                ? 0
                : roundNumber(
                    item.durationMinutes * 60 /
                    item.attempted
                )
    }));

    const weakTopics = topicWise
        .filter(item =>
            item.attempted >= 10 &&
            item.accuracy < 60
        )
        .sort((a, b) => a.accuracy - b.accuracy);

    return {
        totalSessions: overview.sessions,
        attempted: overview.attempted,
        correct: overview.correct,

        incorrect:
            overview.attempted - overview.correct,

        accuracy: percentage(
            overview.correct,
            overview.attempted
        ),

        durationMinutes: overview.durationMinutes,

        averageTimeSeconds:
            overview.attempted === 0
                ? 0
                : roundNumber(
                    overview.durationMinutes * 60 /
                    overview.attempted
                ),

        topicWise,
        weakTopics
    };
};

const getTaskAnalytics = async userId => {
    const now = new Date();

    const completedCondition = {
        $eq: [
            `$${FIELDS.taskStatus}`,
            FIELDS.taskCompleted
        ]
    };

    const [result] = await Task.aggregate([
        {
            $match: {
                user: userId
            }
        },

        {
            $facet: {
                overview: [
                    {
                        $group: {
                            _id: null,

                            total: { $sum: 1 },

                            completed: {
                                $sum: {
                                    $cond: [
                                        completedCondition,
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
                                                        `$${FIELDS.taskStatus}`,
                                                        FIELDS.taskCompleted
                                                    ]
                                                },

                                                {
                                                    $ne: [
                                                        `$${FIELDS.taskStatus}`,
                                                        "Cancelled"
                                                    ]
                                                },

                                                {
                                                    $ne: [
                                                        {
                                                            $ifNull: [
                                                                `$${FIELDS.taskDeadline}`,
                                                                null
                                                            ]
                                                        },
                                                        null
                                                    ]
                                                },

                                                {
                                                    $lt: [
                                                        `$${FIELDS.taskDeadline}`,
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

                            studyMinutes: {
                                $sum: `$${FIELDS.taskDuration}`
                            }
                        }
                    }
                ],

                priorityWise: [
                    {
                        $group: {
                            _id: "$priority",
                            count: { $sum: 1 }
                        }
                    }
                ],

                statusWise: [
                    {
                        $group: {
                            _id: `$${FIELDS.taskStatus}`,
                            count: { $sum: 1 }
                        }
                    }
                ]
            }
        }
    ]);

    const overview = result.overview[0] || {
        total: 0,
        completed: 0,
        overdue: 0,
        studyMinutes: 0
    };

    const byStatus = groupToObject(
        result.statusWise
    );

    const cancelled = byStatus.Cancelled || 0;

    const actionable = overview.total - cancelled;

    return {
        total: overview.total,
        completed: overview.completed,

        pending:
            actionable - overview.completed,

        cancelled,
        overdue: overview.overdue,

        completionRate: percentage(
            overview.completed,
            actionable
        ),

        studyMinutes: overview.studyMinutes,

        studyHours: roundNumber(
            overview.studyMinutes / 60
        ),

        byPriority: groupToObject(
            result.priorityWise
        ),

        byStatus
    };
};

const getCompanyAnalytics = async userId => {
    const companies = await Company.find({
        user: userId
    }).select(
        "name role priority rounds questions checklist"
    );

    const totals = {
        totalRounds: 0,
        readyRounds: 0,
        totalQuestions: 0,
        practisedQuestions: 0,
        totalChecklist: 0,
        completedChecklist: 0,
        totalItems: 0,
        completedItems: 0
    };

    const companyWise = companies.map(company => {
        const progress = company.progress;

        for (const key of Object.keys(totals)) {
            totals[key] += progress[key];
        }

        return {
            id: company._id,
            name: company.name,
            role: company.role,
            priority: company.priority,
            progress: progress.overallProgress
        };
    });

    const averageProgress =
        companies.length === 0
            ? 0
            : roundNumber(
                companyWise.reduce(
                    (sum, company) =>
                        sum + company.progress,
                    0
                ) / companies.length
            );

    return {
        totalCompanies: companies.length,

        highPriorityCompanies:
            companies.filter(
                company => company.priority === "High"
            ).length,

        ...totals,

        overallProgress: percentage(
            totals.completedItems,
            totals.totalItems
        ),

        averageProgress,

        companyWise: companyWise.sort(
            (a, b) => b.progress - a.progress
        )
    };
};

const getWeeklyActivity = async userId => {
    const { start, end, dates } =
        getLastSevenDays();

    const dateExpression = field => ({
        $dateToString: {
            format: "%Y-%m-%d",
            date: `$${field}`,
            timezone: "Asia/Kolkata"
        }
    });

    const [aptitudeDays, taskDays] =
        await Promise.all([
            AptitudeSession.aggregate([
                {
                    $match: {
                        user: userId,

                        [FIELDS.aptitudeDate]: {
                            $gte: start,
                            $lt: end
                        }
                    }
                },

                {
                    $group: {
                        _id: dateExpression(
                            FIELDS.aptitudeDate
                        ),

                        minutes: {
                            $sum: `$${FIELDS.aptitudeDuration}`
                        },

                        sessions: { $sum: 1 }
                    }
                }
            ]),

            Task.aggregate([
                {
                    $match: {
                        user: userId,

                        [FIELDS.taskStatus]:
                            FIELDS.taskCompleted,

                        [FIELDS.taskCompletedAt]: {
                            $gte: start,
                            $lt: end
                        }
                    }
                },

                {
                    $group: {
                        _id: dateExpression(
                            FIELDS.taskCompletedAt
                        ),

                        minutes: {
                            $sum: `$${FIELDS.taskDuration}`
                        },

                        completedTasks: {
                            $sum: 1
                        }
                    }
                }
            ])
        ]);

    const aptitudeMap = new Map(
        aptitudeDays.map(item => [
            item._id,
            item
        ])
    );

    const taskMap = new Map(
        taskDays.map(item => [
            item._id,
            item
        ])
    );

    const days = dates.map(date => {
        const aptitude = aptitudeMap.get(date);
        const tasks = taskMap.get(date);

        const aptitudeMinutes =
            aptitude?.minutes || 0;

        const taskMinutes =
            tasks?.minutes || 0;

        const totalMinutes =
            aptitudeMinutes + taskMinutes;

        return {
            date,
            aptitudeMinutes,
            taskMinutes,
            totalMinutes,

            studyHours: roundNumber(
                totalMinutes / 60
            ),

            aptitudeSessions:
                aptitude?.sessions || 0,

            completedTasks:
                tasks?.completedTasks || 0
        };
    });

    const totalMinutes = days.reduce(
        (sum, day) => sum + day.totalMinutes,
        0
    );

    return {
        timezone: "Asia/Kolkata",

        totalMinutes,

        totalHours: roundNumber(
            totalMinutes / 60
        ),

        dailyAverageHours: roundNumber(
            totalMinutes / 60 / 7
        ),

        activeDays: days.filter(
            day => day.totalMinutes > 0
        ).length,

        days
    };
};

const getRecentActivities = async (
    userId,
    limit = 10
) => {
    const filter = {
        user: userId
    };

    const recent = (model, fields) =>
        model.find(filter)
            .select(fields)
            .sort({ updatedAt: -1 })
            .limit(limit)
            .lean();

    const [
        applications,
        problems,
        aptitude,
        tasks,
        companies
    ] = await Promise.all([
        recent(
            Application,
            "company role status createdAt updatedAt"
        ),

        recent(
            Problem,
            `${FIELDS.problemTitle} ${FIELDS.problemStatus} createdAt updatedAt`
        ),

        recent(
            AptitudeSession,
            "topic createdAt updatedAt"
        ),

        recent(
            Task,
            `${FIELDS.taskTitle} ${FIELDS.taskStatus} createdAt updatedAt`
        ),

        recent(
            Company,
            "name createdAt updatedAt"
        )
    ]);

    const formatActivity = (
        records,
        type,
        getTitle,
        getDescription
    ) => {
        return records.map(record => ({
            id: record._id,
            type,

            action:
                new Date(record.createdAt).getTime() ===
                new Date(record.updatedAt).getTime()
                    ? "Created"
                    : "Updated",

            title: getTitle(record),

            description:
                getDescription(record),

            timestamp: record.updatedAt
        }));
    };

    const activities = [
        ...formatActivity(
            applications,
            "Application",
            item => item.company,
            item => `${item.role} - ${item.status}`
        ),

        ...formatActivity(
            problems,
            "DSA",
            item => item[FIELDS.problemTitle],
            item => item[FIELDS.problemStatus]
        ),

        ...formatActivity(
            aptitude,
            "Aptitude",
            item => item.topic,
            () => "Aptitude practice session"
        ),

        ...formatActivity(
            tasks,
            "Task",
            item => item[FIELDS.taskTitle],
            item => item[FIELDS.taskStatus]
        ),

        ...formatActivity(
            companies,
            "Company",
            item => item.name,
            () => "Company preparation"
        )
    ];

    return activities
        .sort(
            (a, b) =>
                new Date(b.timestamp) -
                new Date(a.timestamp)
        )
        .slice(0, limit);
};

export const getDashboard = async (req, res) => {
    try {
        validateSchemaFields();

        const userId = getUserId(req);

        const [
            applications,
            dsa,
            aptitude,
            productivity,
            companies,
            weeklyActivity,
            recentActivities
        ] = await Promise.all([
            getApplicationAnalytics(userId),
            getDSAAnalytics(userId),
            getAptitudeAnalytics(userId),
            getTaskAnalytics(userId),
            getCompanyAnalytics(userId),
            getWeeklyActivity(userId),
            getRecentActivities(userId, 10)
        ]);

        const readiness = calculateReadiness({
            dsa: dsa.completionRate,
            aptitude: aptitude.accuracy,
            company: companies.averageProgress,
            productivity: productivity.completionRate
        });

        return res.status(200).json({
            success: true,

            generatedAt: new Date(),

            user: {
                id: req.user._id,
                name: req.user.name
            },

            readiness,

            overview: {
                applications: applications.total,
                activeApplications: applications.active,
                offers: applications.offers,

                dsaSolved: dsa.solved,
                dsaTotal: dsa.total,

                aptitudeAccuracy: aptitude.accuracy,
                aptitudeSessions: aptitude.totalSessions,

                tasksCompleted: productivity.completed,
                pendingTasks: productivity.pending,
                overdueTasks: productivity.overdue,

                targetCompanies: companies.totalCompanies,

                companyProgress:
                    companies.averageProgress,

                weeklyStudyHours:
                    weeklyActivity.totalHours
            },

            applications,
            dsa,
            aptitude,
            productivity,
            companies,
            weeklyActivity,
            recentActivities
        });

    } catch (error) {
        return handleError(res, error);
    }
};

export const getDashboardReadiness = async (
    req,
    res
) => {
    try {
        validateSchemaFields();

        const userId = getUserId(req);

        const [
            dsa,
            aptitude,
            companies,
            productivity
        ] = await Promise.all([
            getDSAAnalytics(userId),
            getAptitudeAnalytics(userId),
            getCompanyAnalytics(userId),
            getTaskAnalytics(userId)
        ]);

        const readiness = calculateReadiness({
            dsa: dsa.completionRate,
            aptitude: aptitude.accuracy,
            company: companies.averageProgress,
            productivity: productivity.completionRate
        });

        return res.status(200).json({
            success: true,
            readiness
        });

    } catch (error) {
        return handleError(res, error);
    }
};

export const getDashboardWeeklyActivity = async (
    req,
    res
) => {
    try {
        validateSchemaFields();

        const userId = getUserId(req);

        const weeklyActivity =
            await getWeeklyActivity(userId);

        return res.status(200).json({
            success: true,
            weeklyActivity
        });

    } catch (error) {
        return handleError(res, error);
    }
};

export const getDashboardActivities = async (
    req,
    res
) => {
    try {
        validateSchemaFields();

        const rawLimit = req.query.limit ?? "10";

        if (
            typeof rawLimit !== "string" ||
            !/^\d+$/.test(rawLimit) ||
            Number(rawLimit) < 1 ||
            Number(rawLimit) > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Limit must be between 1 and 50"
            });
        }

        const activities = await getRecentActivities(
            getUserId(req),
            Number(rawLimit)
        );

        return res.status(200).json({
            success: true,
            count: activities.length,
            activities
        });

    } catch (error) {
        return handleError(res, error);
    }
};
