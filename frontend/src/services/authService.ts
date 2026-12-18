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

interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

interface OtpRequest {
  email: string;
  otp: string;
}

interface AuthMessageResponse {
  message: string;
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

  async register(details: RegisterRequest) {
    const response = await api.post<AuthMessageResponse>(
      "/auth/register",
      details
    );

    return response.data;
  },

  async verifyOtp(details: OtpRequest) {
    const response = await api.post<AuthMessageResponse>(
      "/auth/verify-otp",
      details
    );

    return response.data;
  },

  async resendOtp(email: string) {
    const response = await api.post<AuthMessageResponse>(
      "/auth/resend-otp",
      { email }
    );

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