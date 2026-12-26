import api from "../api/axios";

export const getProblems = async (params = {}) => {
  const response = await api.get("/dsa", {
    params,
  });

  return response.data;
};

export const getProblemById = async (id) => {
  const response = await api.get(`/dsa/${id}`);

  return response.data;
};

export const createProblem = async (data) => {
  const response = await api.post("/dsa", data);

  return response.data;
};

export const updateProblem = async (id, data) => {
  const response = await api.patch(
    `/dsa/${id}`,
    data
  );

  return response.data;
};

export const deleteProblem = async (id) => {
  const response = await api.delete(`/dsa/${id}`);

  return response.data;
};

export const getDSAStats = async () => {
  const response = await api.get("/dsa/stats");

  return response.data;
};

export const getDueRevisions = async () => {
  const response = await api.get("/dsa/revisions");

  return response.data;
};

export const completeRevision = async (
  id,
  data = {}
) => {
  const response = await api.post(
    `/dsa/${id}/revise`,
    data
  );

  return response.data;
};