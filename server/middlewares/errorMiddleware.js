
// Handle unknown routes
export const notFound = (req, res) => {
    return res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
};

// Centralized error handler
export const errorHandler = (
    error,
    req,
    res,
    next
) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body is too large"
        });
    }

    if (error.code === "CORS_DENIED") {
        return res.status(403).json({
            success: false,
            message: "Origin is not allowed"
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid input data"
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid resource identifier"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Resource already exists"
        });
    }

    console.error(
        "Unhandled server error:",
        error.name
    );

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};
