import api from "../api/axios";

export const getSessions = async (params = {}) => {
  const response = await api.get("/aptitude", {
    params,
  });

  return response.data;
};

export const getSessionById = async (id) => {
  const response = await api.get(`/aptitude/${id}`);

  return response.data;
};

export const createSession = async (data) => {
  const response = await api.post("/aptitude", data);

  return response.data;
};

export const updateSession = async (id, data) => {
  const response = await api.patch(
    `/aptitude/${id}`,
    data
  );

  return response.data;
};

export const deleteSession = async (id) => {
  const response = await api.delete(`/aptitude/${id}`);

  return response.data;
};

export const getAptitudeStats = async () => {
  const response = await api.get("/aptitude/stats");

  return response.data;
};

export const getWeakTopics = async (params = {}) => {
  const response = await api.get(
    "/aptitude/weak-topics",
    { params }
  );

  return response.data;
};

export const getPracticeHistory = async () => {
  const response = await api.get("/aptitude/history");

  return response.data;
};