export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface AuthResponse {
  message: string;
  data: {
    user: User;
    token: string;
    token_type: string;
    expires_in: number | null;
    expires_at: string | null;
  };
}

export interface UserResponse {
  data: User;
}

export interface AuthUserResponse {
  message: string;
  data: User;
}

export interface MessageResponse {
  message: string;
}

export type ApiFieldErrors = Partial<Record<string, string[]>>;

export interface ApiErrorPayload {
  message?: string;
  code?: string;
  errors?: ApiFieldErrors;
}
