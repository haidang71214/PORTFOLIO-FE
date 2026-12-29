// ============================================
// AUTH TYPES — sync với API docs lawoh.click
// ============================================

// ---------- USER ----------
export interface AuthUser {
  id: string;
  username: string;
  email: string;
  images_url: string | null;
  role: "user" | "admin";
  major: "it" | "journalist" | "designer" | "economics" | "other";
  created_at: string;
  /** Chỉ có trong danh sách của quản trị viên */
  pro_until?: string | null;
}

// Alias ngắn để tương thích với code cũ (webStorageClient dùng Users)
export type Users = AuthUser;

// ---------- LOGIN ----------
// Request
export interface LoginRequest {
  email: string;
  password: string;
}

// Response: POST /auth/login => { accessToken, user }, refresh token chỉ nằm trong HttpOnly cookie
export interface LoginResponse {
  accessToken: string;     // Access Token — lưu vào cookie
  user: AuthUser;
}

// ---------- REGISTER ----------
// Request: multipart/form-data
export interface RegisterRequest {
  username: string;
  email: string;
  pass: string;            // Lưu ý: field là "pass" chứ không phải "password"
  major: "it" | "journalist" | "designer" | "economics" | "other";
  role: "admin" | "user";
  images?: File;           // Optional file upload
  code?: string;           // Mã trong email, bỏ trống khi server không cần mã
}

// Request: POST /auth/register-code
export interface RegisterCodeRequest {
  email: string;
}

// Response: máy phát triển chưa cài email thì codeNeeded là false
export interface RegisterCodeResponse {
  codeNeeded: boolean;
}

// Response: POST /auth/register => AuthUser
export type RegisterResponse = AuthUser;

// ---------- FORGOT PASSWORD ----------
// Request: POST /auth/forgotPass
export interface ForgotPasswordRequest {
  email: string;
}

// Response
export interface ForgotPasswordResponse {
  message: string; // "Gửi mail thành công rồi nha!"
}

// ---------- RESET PASSWORD ----------
// Request: POST /auth/reset-pass
// Lưu ý: field là "newPassWord" — chữ W VIẾT HOA
export interface ResetPasswordRequest {
  email: string;
  resetToken: string;      // Mã 7 ký tự nhận qua email
  newPassWord: string;     // Chú ý chữ W hoa theo API docs
}

// Response: POST /auth/reset-pass => AuthUser
export type ResetPasswordResponse = AuthUser;

// ---------- LOGOUT ----------
// Response: POST /auth/logout => { message: string }
export interface LogoutResponse {
  message: string; // "logout success"
}

// ---------- EXTEND TOKEN (Refresh Access Token) ----------
// Response: POST /auth/extend-token => { accessToken: string }
export interface ExtendTokenResponse {
  accessToken: string;
}

// ---------- GET ME ----------
// Response: GET /auth/me => AuthUser trực tiếp (flat object)
export type GetMeResponse = AuthUser;

// ── Legacy aliases (giữ để tương thích với code cũ chưa refactor) ──
/** @deprecated Dùng LoginRequest thay thế */
export type { LoginRequest as LoginDto };
/** @deprecated Dùng ForgotPasswordRequest thay thế */
export interface sendEmailForgotPassword {
  email: string;
}
/** @deprecated Dùng ResetPasswordRequest thay thế */
export interface resetPasswordInformation {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
}
/** @deprecated */
export interface RegisterRequestDto {
  email: string;
  password: string;
  confirmPassword: string;
  username?: string;
  fullName?: string;
}
/** @deprecated */
export interface RegisterResponseDto {
  message: string;
  email: string;
}
/** @deprecated */
export interface Logout {
  message: string;
}
/** @deprecated */
export interface LoginResponse_Legacy {
  accessToken: string;
  refreshToken?: string;
  user: Users;
}
/** @deprecated */
export type LoginGGResponse = LoginResponse_Legacy;

// ---------- ERROR RESPONSE ----------
export interface ApiError {
  status: number;
  data: {
    message: string;
    error: string;
    statusCode: number;
  };
}

export type ErrorForm = ApiError;

// ---------- UPDATE ME ----------
export interface UpdateMeRequest {
  username?: string;
  email?: string;
  password?: string;
  current_password?: string;
  major?: "it" | "journalist" | "designer" | "economics" | "other";
  role?: "admin" | "user";
  images?: File;
}

export type UpdateMeResponse = AuthUser;

