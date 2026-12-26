
export const getApiError = (error) => {

    if (error.code === "ECONNABORTED") {
        return "Request timed out. Please try again.";
    }

    if (!error.response) {
        return "Unable to connect to the server. Check your connection.";
    }

    const { status, data } = error.response;

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
        return data.errors
            .map((item) => item.message || item.msg)
            .filter(Boolean)
            .join(", ") || "Validation failed.";
    }

    if (typeof data?.message === "string") {
        return data.message;
    }

    switch (status) {

        case 400:
            return "Invalid request.";

        case 401:
            return "Authentication required.";

        case 403:
            return "You do not have permission.";

        case 404:
            return "Requested resource not found.";

        case 409:
            return "This resource already exists.";

        case 429:
            return "Too many requests. Please try again later.";

        case 500:
            return "Internal server error.";

        default:
            return "Something went wrong. Please try again.";
    }
};
