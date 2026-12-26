import mongoose from "mongoose";
import Company from "../models/Company.js";

import {
    validationResult,
    matchedData
} from "express-validator";

const checkValidation = (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });

        return false;
    }

    return true;
};

const handleError = (res, error) => {
    console.error("Company error:", error.name);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            errors: Object.values(error.errors).map(
                item => ({
                    field: item.path,
                    message: item.message
                })
            )
        });
    }

    if (error.name === "VersionError") {
        return res.status(409).json({
            success: false,
            message: "Company changed. Please retry."
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

const notFound = (
    res,
    message = "Company not found"
) => {
    return res.status(404).json({
        success: false,
        message
    });
};

const findOwnedCompany = req => {
    return Company.findOne({
        _id: req.params.id,
        user: req.user._id
    });
};

const getBody = req => {
    return matchedData(req, {
        locations: ["body"]
    });
};

const percentage = (completed, total) => {
    return total === 0
        ? 0
        : Number(
            (completed / total * 100).toFixed(2)
        );
};

// CREATE COMPANY
export const createCompany = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await Company.create({
            ...getBody(req),
            user: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Company created successfully",
            company
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL COMPANIES
export const getCompanies = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            priority,
            page = 1,
            limit = 10
        } = matchedData(req, {
            locations: ["query"]
        });

        const filter = {
            user: req.user._id
        };

        if (priority) {
            filter.priority = priority;
        }

        const [companies, total] = await Promise.all([
            Company.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Company.countDocuments(filter)
        ]);

        // Return summaries without large embedded arrays
        const summaries = companies.map(company => {
            const {
                rounds,
                questions,
                checklist,
                ...summary
            } = company.toJSON();

            return summary;
        });

        return res.status(200).json({
            success: true,
            count: summaries.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            companies: summaries
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE COMPANY
export const getCompanyById = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        return res.status(200).json({
            success: true,
            company
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE COMPANY
export const updateCompany = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const updates = getBody(req);

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        Object.assign(company, updates);

        await company.save();

        return res.status(200).json({
            success: true,
            message: "Company updated successfully",
            company
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE COMPANY
export const deleteCompany = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await Company.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!company) return notFound(res);

        return res.status(200).json({
            success: true,
            message: "Company deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// CREATE EMBEDDED ITEM
const addItem = field => async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        const item = company[field].create(
            getBody(req)
        );

        company[field].push(item);

        await company.save();

        return res.status(201).json({
            success: true,
            message: "Item added successfully",
            item,
            progress: company.progress
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL EMBEDDED ITEMS
const getItems = field => async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        const items = Array.from(company[field]);

        if (field === "rounds") {
            items.sort((a, b) => a.order - b.order);
        }

        return res.status(200).json({
            success: true,
            count: items.length,
            items,
            progress: company.progress
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE EMBEDDED ITEM
const getItem = field => async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        const item = company[field].id(
            req.params.itemId
        );

        if (!item) {
            return notFound(res, "Item not found");
        }

        return res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE EMBEDDED ITEM
const updateItem = field => async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const updates = getBody(req);

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        const item = company[field].id(
            req.params.itemId
        );

        if (!item) {
            return notFound(res, "Item not found");
        }

        Object.assign(item, updates);

        await company.save();

        return res.status(200).json({
            success: true,
            message: "Item updated successfully",
            item,
            progress: company.progress
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE EMBEDDED ITEM
const deleteItem = field => async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const company = await findOwnedCompany(req);

        if (!company) return notFound(res);

        const item = company[field].id(
            req.params.itemId
        );

        if (!item) {
            return notFound(res, "Item not found");
        }

        item.deleteOne();

        await company.save();

        return res.status(200).json({
            success: true,
            message: "Item deleted successfully",
            progress: company.progress
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// Recruitment round controllers
export const addRound = addItem("rounds");
export const getRounds = getItems("rounds");
export const getRound = getItem("rounds");
export const updateRound = updateItem("rounds");
export const deleteRound = deleteItem("rounds");

// Interview question controllers
export const addQuestion = addItem("questions");
export const getQuestions = getItems("questions");
export const getQuestion = getItem("questions");
export const updateQuestion = updateItem("questions");
export const deleteQuestion = deleteItem("questions");

// Preparation checklist controllers
export const addChecklistItem = addItem("checklist");
export const getChecklist = getItems("checklist");
export const getChecklistItem = getItem("checklist");
export const updateChecklistItem = updateItem("checklist");
export const deleteChecklistItem = deleteItem("checklist");


// GET COMPANY PREPARATION STATISTICS
export const getCompanyStats = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(
            String(req.user._id)
        );

        const [result] = await Company.aggregate([
            {
                $match: {
                    user: userId
                }
            },

            {
                $project: {
                    name: 1,
                    role: 1,
                    priority: 1,
                    questions: 1,

                    totalRounds: {
                        $size: "$rounds"
                    },

                    readyRounds: {
                        $size: {
                            $filter: {
                                input: "$rounds",
                                as: "round",
                                cond: {
                                    $eq: [
                                        "$$round.status",
                                        "Ready"
                                    ]
                                }
                            }
                        }
                    },

                    totalQuestions: {
                        $size: "$questions"
                    },

                    practisedQuestions: {
                        $size: {
                            $filter: {
                                input: "$questions",
                                as: "question",
                                cond: {
                                    $eq: [
                                        "$$question.isPractised",
                                        true
                                    ]
                                }
                            }
                        }
                    },

                    totalChecklist: {
                        $size: "$checklist"
                    },

                    completedChecklist: {
                        $size: {
                            $filter: {
                                input: "$checklist",
                                as: "item",
                                cond: {
                                    $eq: [
                                        "$$item.isCompleted",
                                        true
                                    ]
                                }
                            }
                        }
                    }
                }
            },

            {
                $facet: {
                    overview: [
                        {
                            $group: {
                                _id: null,

                                totalCompanies: {
                                    $sum: 1
                                },

                                highPriorityCompanies: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$priority",
                                                    "High"
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                totalRounds: {
                                    $sum: "$totalRounds"
                                },

                                readyRounds: {
                                    $sum: "$readyRounds"
                                },

                                totalQuestions: {
                                    $sum: "$totalQuestions"
                                },

                                practisedQuestions: {
                                    $sum: "$practisedQuestions"
                                },

                                totalChecklist: {
                                    $sum: "$totalChecklist"
                                },

                                completedChecklist: {
                                    $sum: "$completedChecklist"
                                }
                            }
                        }
                    ],

                    companyWise: [
                        {
                            $project: {
                                questions: 0
                            }
                        },
                        {
                            $sort: { name: 1 }
                        }
                    ],

                    questionCategoryWise: [
                        {
                            $unwind: "$questions"
                        },

                        {
                            $group: {
                                _id: "$questions.category",

                                totalQuestions: {
                                    $sum: 1
                                },

                                practisedQuestions: {
                                    $sum: {
                                        $cond: [
                                            "$questions.isPractised",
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
            totalCompanies: 0,
            highPriorityCompanies: 0,
            totalRounds: 0,
            readyRounds: 0,
            totalQuestions: 0,
            practisedQuestions: 0,
            totalChecklist: 0,
            completedChecklist: 0
        };

        delete overview._id;

        const calculateProgress = data => {
            const totalItems =
                data.totalRounds +
                data.totalQuestions +
                data.totalChecklist;

            const completedItems =
                data.readyRounds +
                data.practisedQuestions +
                data.completedChecklist;

            return {
                ...data,

                totalItems,
                completedItems,

                roundProgress: percentage(
                    data.readyRounds,
                    data.totalRounds
                ),

                questionProgress: percentage(
                    data.practisedQuestions,
                    data.totalQuestions
                ),

                checklistProgress: percentage(
                    data.completedChecklist,
                    data.totalChecklist
                ),

                overallProgress: percentage(
                    completedItems,
                    totalItems
                )
            };
        };

        const companyWise = result.companyWise.map(
            calculateProgress
        );

        const questionCategoryWise =
            result.questionCategoryWise.map(
                ({ _id, ...data }) => ({
                    category: _id,
                    ...data,

                    practiceRate: percentage(
                        data.practisedQuestions,
                        data.totalQuestions
                    )
                })
            );

        const averageCompanyProgress =
            companyWise.length === 0
                ? 0
                : Number(
                    (
                        companyWise.reduce(
                            (sum, company) =>
                                sum + company.overallProgress,
                            0
                        ) / companyWise.length
                    ).toFixed(2)
                );

        return res.status(200).json({
            success: true,

            overview: {
                ...calculateProgress(overview),
                averageCompanyProgress
            },

            companyWise,
            questionCategoryWise
        });

    } catch (error) {
        return handleError(res, error);
    }
};
