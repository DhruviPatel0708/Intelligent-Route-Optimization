
import api from "./api";

export interface ProfileUpdatePayload {
  full_name: string;
  email: string;
  phone: string;
}

export interface PasswordChangePayload {
  current_password: string;
  new_password: string;
}

export interface ProfileUser {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  role: "ADMIN" | "DRIVER" | "CUSTOMER";
}

export async function updateMyProfile(
  payload: ProfileUpdatePayload,
): Promise<ProfileUser> {
  const response = await api.put<ProfileUser>(
    "/api/auth/me/profile",
    payload,
  );

  return response.data;
}

export async function changeMyPassword(
  payload: PasswordChangePayload,
): Promise<{ success: boolean; message: string }> {
  const response = await api.put<{
    success: boolean;
    message: string;
  }>("/api/auth/me/password", payload);

  return response.data;
}
