import { httpClient } from "./httpClient";

export class AuthService {
  async login(usernameOrEmail: string, password: string) {
    const res = await httpClient.post("/auth/login", {
      usernameOrEmail,
      password,
    });
    return res.data;
  }

  async register(data: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
    profileImage?: string | null;
  }) {
    const res = await httpClient.post("/auth/register", data);
    return res.data;
  }
}
