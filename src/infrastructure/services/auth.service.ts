import { axiosInstance } from "@infra/api";
import type { User } from "@core/types";

interface LoginResponse {
  token: string;
  user: User;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await axiosInstance.post<LoginResponse>("/auth/login", {
      email,
      password,
    });
    return data;
  },

  async logout(): Promise<void> {
    await axiosInstance.post("/auth/logout");
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await axiosInstance.get<User>("/auth/me");
    return data;
  },
};
