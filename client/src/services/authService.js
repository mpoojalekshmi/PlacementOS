
import api from "../api/axios.js";

export const registerUser = async (userData) => {

    const response = await api.post(
        "/auth/register",
        userData,
        { skipAuth: true }
    );

    return response.data;
};

export const loginUser = async (credentials) => {

    const response = await api.post(
        "/auth/login",
        credentials,
        { skipAuth: true }
    );

    return response.data;
};

export const getCurrentUser = async () => {

    const response = await api.get("/auth/me");

    return response.data;
};
