// In production the backend serves this site, so requests go to the same address.
const API_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:8000");
export default API_URL;
