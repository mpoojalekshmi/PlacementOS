
import api from "../api/axios";

// Fetch user profile
export const getProfile = async () => {
    const response = await api.get("/auth/me");

    return response.data;
};

// Update user profile
export const updateProfile = async (data) => {
    const response = await api.patch(
        "/auth/profile",
        data
    );

    return response.data;
};

// Change password
export const changePassword = async (data) => {
    const response = await api.patch(
        "/auth/change-password",
        data
    );

    return response.data;
};
