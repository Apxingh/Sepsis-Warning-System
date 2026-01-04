import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export const getPatients = () => API.get("/patients");
export const getPrediction = (id) => API.get(`/predict/${id}`);
export const getMetrics = () => API.get("/metrics");
export const getTraining = () => API.get("/training");
export const getTimeline = (id) => API.get(`/patient/${id}/timeline`);

