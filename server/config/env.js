
export const validateEnv = () => {
    const requiredVariables = [
        "MONGO_URI",
        "JWT_SECRET"
    ];

    const missingVariables = requiredVariables.filter(
        (key) => !process.env[key]?.trim()
    );

    if (missingVariables.length > 0) {
        throw new Error(
            `Missing environment variables: ${missingVariables.join(", ")}`
        );
    }

    if (Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
        throw new Error(
            "JWT_SECRET must contain at least 32 bytes"
        );
    }

    const port = Number(process.env.PORT || 8080);

    if (
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535
    ) {
        throw new Error("Invalid PORT configuration");
    }

    if (
        process.env.NODE_ENV === "production" &&
        !process.env.CLIENT_URL
    ) {
        throw new Error(
            "CLIENT_URL is required in production"
        );
    }

    console.log("Environment configuration validated");
};
