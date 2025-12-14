import axios from "axios";

export const flaskClient = axios.create({
  baseURL: process.env.FLASK_URL || " http://127.0.0.1:3000",
  timeout: 10000,
});
