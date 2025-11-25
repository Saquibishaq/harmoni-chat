import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5003/api",
});

// Call the AI chat endpoint
export const chatWithAI = (message, persona) =>
  API.post("/ai/chat", { message, persona });
