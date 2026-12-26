import api from "../api/axios";

// Company profile APIs

export const getCompanies = async (params = {}) => {
    const response = await api.get("/companies", { params });
    return response.data;
};

export const getCompanyById = async (id) => {
    const response = await api.get(`/companies/${id}`);
    return response.data;
};

export const createCompany = async (data) => {
    const response = await api.post("/companies", data);
    return response.data;
};

export const updateCompany = async (id, data) => {
    const response = await api.patch(`/companies/${id}`, data);
    return response.data;
};

export const deleteCompany = async (id) => {
    const response = await api.delete(`/companies/${id}`);
    return response.data;
};

export const getCompanyStats = async () => {
    const response = await api.get("/companies/stats");
    return response.data;
};

// Reusable embedded item APIs

const itemAPI = (field) => ({
    add: async (id, data) => {
        const response = await api.post(
            `/companies/${id}/${field}`, data
        );
        return response.data;
    },

    list: async (id) => {
        const response = await api.get(
            `/companies/${id}/${field}`
        );
        return response.data;
    },

    get: async (id, itemId) => {
        const response = await api.get(
            `/companies/${id}/${field}/${itemId}`
        );
        return response.data;
    },

    update: async (id, itemId, data) => {
        const response = await api.patch(
            `/companies/${id}/${field}/${itemId}`, data
        );
        return response.data;
    },

    remove: async (id, itemId) => {
        const response = await api.delete(
            `/companies/${id}/${field}/${itemId}`
        );
        return response.data;
    }
});

export const roundAPI = itemAPI("rounds");

export const questionAPI = itemAPI("questions");

export const checklistAPI = itemAPI("checklist");

export const preparationAPI = {
    rounds: roundAPI,
    questions: questionAPI,
    checklist: checklistAPI
};
