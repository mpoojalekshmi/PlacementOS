import express from "express";
import cors from "cors";
import helmet from "helmet";

import { apiLimiter } from "./middlewares/rateLimiter.js";

import {
    notFound,
    errorHandler
} from "./middlewares/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import dsaRoutes from "./routes/dsaRoutes.js";
import aptitudeRoutes from "./routes/aptitudeRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

const isProduction =
    process.env.NODE_ENV === "production";

app.disable("x-powered-by");

app.use(
    helmet({
        strictTransportSecurity:
            isProduction ? undefined : false
    })
);

const allowedOrigins = (
    process.env.CLIENT_URL ||
    "http://localhost:5173"
)
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            const error = new Error("Origin is not allowed");
            error.code = "CORS_DENIED";

            return callback(error);
        },

        methods: [
            "GET",
            "POST",
            "PATCH",
            "PUT",
            "DELETE",
            "OPTIONS"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ],

        credentials: false
    })
);

app.use("/api", apiLimiter);

app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to PlacementOS API"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "healthy"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/dsa", dsaRoutes);
app.use("/api/aptitude", aptitudeRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;