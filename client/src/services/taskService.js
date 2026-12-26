
import api from "../api/axios";

export const getTasks = async (params = {}) => {
    const response = await api.get("/tasks", { params });
    return response.data;
};

export const getTaskById = async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
};

export const createTask = async (data) => {
    const response = await api.post("/tasks", data);
    return response.data;
};

export const updateTask = async (id, data) => {
    const response = await api.patch(`/tasks/${id}`, data);
    return response.data;
};

export const deleteTask = async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
};

export const completeTask = async (id, data = {}) => {
    const response = await api.patch(
        `/tasks/${id}/complete`,
        data
    );
    return response.data;
};

export const getTaskStats = async () => {
    const response = await api.get("/tasks/stats");
    return response.data;
};

export const getOverdueTasks = async () => {
    const response = await api.get("/tasks/overdue");
    return response.data;
};

export const getStudySchedule = async (date) => {
    const response = await api.get("/tasks/schedule", {
        params: { date }
    });
    return response.data;
};
