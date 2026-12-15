
import api from "./api";

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

const authService = {
  async login(credentials: LoginRequest) {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      credentials
    );

    localStorage.setItem("accessToken", response.data.accessToken);

    return response.data;
  },

  logout() {
    localStorage.removeItem("accessToken");
  },

  isAuthenticated() {
    return Boolean(localStorage.getItem("accessToken"));
  },
};

export default authService;
