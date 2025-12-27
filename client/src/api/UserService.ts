import { httpClient } from "./httpClient";

export class UserService {
  async getAllUsers() {
    const res = await httpClient.get("/users");
    return res.data;
  }

  async getUser(id: number) {
    const res = await httpClient.get(`/users/${id}`);
    return res.data;
  }
}
