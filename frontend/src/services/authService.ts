import api from "./api";

import type {
  LoginRequest,
  SignupRequest,
  TokenResponse,
  User,
} from "../types/auth";


/**
 * Authenticate an existing user.
 *
 * The role is sent to the backend and the backend
 * verifies it against the role stored in MongoDB.
 */
export async function login(
  payload: LoginRequest,
): Promise<TokenResponse> {
  const response =
    await api.post<TokenResponse>(
      "/api/auth/login",
      payload,
    );

  return response.data;
}


/**
 * Create a new account.
 *
 * Public signup creates CUSTOMER accounts only.
 */
export async function signup(
  payload: SignupRequest,
): Promise<User> {
  const response =
    await api.post<User>(
      "/api/auth/signup",
      payload,
    );

  return response.data;
}


/**
 * Retrieve the currently authenticated user.
 */
export async function getMe(): Promise<User> {
  const response =
    await api.get<User>(
      "/api/auth/me",
    );

  return response.data;
}