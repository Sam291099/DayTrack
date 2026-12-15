
import api from "./api";
import type { User } from "../types/user";

const userService = {
  getCurrentUser: () => api.get<User>("/users/me"),
};

export default userService;
