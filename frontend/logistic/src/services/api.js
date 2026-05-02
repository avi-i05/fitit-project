import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1/logistics`,
  withCredentials: true,
});

export default API;