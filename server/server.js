import dotenv from "dotenv";

import connectDB from "./config/db.js";
import { validateEnv } from "./config/env.js";

dotenv.config();

try {
    validateEnv();

    await connectDB();

    const { default: app } = await import("./app.js");

    const PORT = Number(process.env.PORT || 8080);

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);

        console.log(
            `Environment: ${process.env.NODE_ENV || "development"}`
        );
    });

} catch (error) {
    console.error("Server startup failed:", error.name);

    process.exit(1);
}