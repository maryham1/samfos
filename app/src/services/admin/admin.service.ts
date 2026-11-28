import api from "../../lib/api";

import type {
  Admin,
  AdminAuthResponse,
  AdminLoginPayload,
  AdminLogoutResponse,
  AdminRegisterPayload,
  AdminsResponse,
} from "../../types/admin";

// ============================================================
// LOGIN
// ============================================================

export async function loginAdmin(
  payload: AdminLoginPayload,
): Promise<AdminAuthResponse> {
  return api.post<AdminAuthResponse>("/admin/login", payload);
}

// ============================================================
// LOGOUT
// ============================================================

export async function logoutAdmin(): Promise<AdminLogoutResponse> {
  return api.post<AdminLogoutResponse>("/admin/logout");
}

// ============================================================
// REGISTER ADMIN
// ============================================================

export async function registerAdmin(
  payload: AdminRegisterPayload,
): Promise<AdminAuthResponse> {
  return api.post<AdminAuthResponse>("/admin/register", payload);
}

// ============================================================
// GET CURRENT ADMIN
// ============================================================

export async function getCurrentAdmin(): Promise<AdminAuthResponse> {
  return api.get<AdminAuthResponse>("/admin/me");
}

// ============================================================
// GET ALL ADMINS
// ============================================================

export async function getAdmins(): Promise<AdminsResponse> {
  return api.get<AdminsResponse>("/admin");
}

// ============================================================
// UPDATE ADMIN
// ============================================================

export interface UpdateAdminPayload {
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
}

export async function updateAdmin(
  id: string,
  payload: UpdateAdminPayload,
): Promise<{ success: boolean; message: string; admin: Admin }> {
  return api.patch<{ success: boolean; message: string; admin: Admin }>(
    `/admin/${id}`,
    payload,
  );
}

// ============================================================
// DELETE ADMIN
// ============================================================

export async function deleteAdmin(
  id: string,
): Promise<{ success: boolean; message: string }> {
  return api.delete<{ success: boolean; message: string }>(`/admin/${id}`);
}

// ============================================================
// FORGOT PASSWORD
// ============================================================

export interface ForgotPasswordPayload {
  email: string;
}

export interface PasswordActionResponse {
  success: boolean;
  message: string;
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<PasswordActionResponse> {
  return api.post<PasswordActionResponse>("/admin/forgot-password", payload);
}

// ============================================================
// RESET PASSWORD
// ============================================================

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<PasswordActionResponse> {
  return api.post<PasswordActionResponse>("/admin/reset-password", payload);
}

// ============================================================
// CHANGE PASSWORD
// ============================================================

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<PasswordActionResponse> {
  return api.patch<PasswordActionResponse>("/admin/change-password", payload);
}
