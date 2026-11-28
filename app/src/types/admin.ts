export type AdminRole = "ADMIN" | "STAFF" | "SUPER_ADMIN";

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  createdAt?: string;
}

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export interface AdminRegisterPayload {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "STAFF";
}

export interface AdminAuthResponse {
  message: string;
  admin: Admin;
}

export interface AdminsResponse {
  success?: boolean;
  count?: number;
  admins: Admin[];
}

export interface AdminLogoutResponse {
  message: string;
}
