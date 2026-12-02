import type { AuthResponse, User } from "@/types/models";
import { request } from "./api";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export interface ProfileInput {
  name: string;
  phone: string;
}

export const authService = {
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: { email, password } }),

  signup: (input: SignupInput) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: input }),

  updateProfile: (input: ProfileInput) =>
    request<User>("/auth/me", { method: "PATCH", body: input }),
};

export function validateEmail(email: string) {
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  return isValid ? null : "Введите корректный email";
}

export function validatePassword(password: string) {
  if (password.length < 8) return "Минимум 8 символов";
  if (!/\d/.test(password)) return "Добавьте хотя бы одну цифру";
  if (!/[^A-Za-z0-9]/.test(password)) return "Добавьте хотя бы один спецсимвол (!@#$…)";
  return null;
}
