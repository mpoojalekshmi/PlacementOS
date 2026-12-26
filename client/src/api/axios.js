
import axios from "axios";

import {
    getToken,
    removeToken
} from "../utils/tokenStorage.js";

import { getApiError } from "../utils/apiError.js";

const api = axios.create({

    baseURL:
        import.meta.env.VITE_API_BASE_URL ||
        "http://localhost:8080/api",

    timeout: 15000,

    headers: {
        "Content-Type": "application/json"
    }

});

// Request interceptor

api.interceptors.request.use(

    (config) => {

        const token = getToken();

        if (token && !config.skipAuth) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }

);

// Response interceptor

api.interceptors.response.use(

    (response) => {
        return response;
    },

    (error) => {

        error.userMessage = getApiError(error);

        if (
            error.response?.status === 401 &&
            !error.config?.skipAuth
        ) {

            const sentAuthorization =
                error.config?.headers?.Authorization;

            const currentToken = getToken();

            if (
                currentToken &&
                sentAuthorization === `Bearer ${currentToken}`
            ) {
                removeToken();

                window.dispatchEvent(
                    new Event("placementos:unauthorized")
                );
            }
        }

        return Promise.reject(error);
    }

);

export default api;
