import type {
  AuthUserResponse,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  UserResponse,
} from "@/types/auth";
import { apiClient } from "./client";

export async function loginRequest(payload: LoginPayload): Promise<AuthUserResponse> {
  const response = await apiClient.post<AuthUserResponse>("/auth/login", payload);
  return response.data;
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthUserResponse> {
  const response = await apiClient.post<AuthUserResponse>("/auth/register", payload);
  return response.data;
}

export async function logoutRequest(): Promise<MessageResponse> {
  const response = await apiClient.post<MessageResponse>("/auth/logout");
  return response.data;
}

export async function fetchCurrentUser(): Promise<UserResponse> {
  const response = await apiClient.get<UserResponse>("/auth/me");
  return response.data;
}
