export type UserRole = "ADMIN" | "DRIVER" | "CUSTOMER";

export interface User {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface SignupRequest {
  full_name: string;
  email: string;
  phone: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}