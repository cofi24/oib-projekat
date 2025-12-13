import axios from "axios";

const API_URL = "http://localhost:4000/auth";

export type Role = "ADMIN" | "SALES_MANAGER" | "SELLER";

export interface LoginPayload {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  profileImage?: string | null;
}

export async function login(payload: LoginPayload) {
  const res = await axios.post(`${API_URL}/login`, payload);
  return res.data;
}

export async function register(payload: RegisterPayload) {
  const res = await axios.post(`${API_URL}/register`, payload);
  return res.data;
}
