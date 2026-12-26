import Application from "../models/Application.js";
import {
    validationResult,
    matchedData
} from "express-validator";

// Reusable validation error handler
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

// Reusable server error handler
const handleError = (res, error) => {
    console.error("Application error:", error.name);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid application data"
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

// CREATE APPLICATION
export const createApplication = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const data = matchedData(req, {
            locations: ["body"]
        });

        const application = await Application.create({
            ...data,
            user: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Application created successfully",
            application
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL APPLICATIONS
export const getApplications = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            status,
            search,
            page = 1,
            limit = 10
        } = matchedData(req, {
            locations: ["query"]
        });

        const filter = {
            user: req.user._id
        };

        // Filter by status
        if (status) {
            filter.status = status;
        }

        // Search by company or role
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                {
                    company: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                },
                {
                    role: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                }
            ];
        }

        const skip = (page - 1) * limit;

        const [applications, total] = await Promise.all([
            Application.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit),

            Application.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: applications.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            applications
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE APPLICATION
export const getApplicationById = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const application = await Application.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        return res.status(200).json({
            success: true,
            application
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE APPLICATION
export const updateApplication = async (req, res) => {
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

        const application = await Application.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application updated successfully",
            application
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE APPLICATION
export const deleteApplication = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const application = await Application.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};
