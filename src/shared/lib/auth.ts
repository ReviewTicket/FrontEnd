// 인증 공용 모듈 — 로그인/회원가입/비밀번호 재설정 페이지가 함께 쓴다.
// API 호출, 토큰 보관, 비밀번호 규칙을 한곳에 모아 중복을 없앤다.

export type Role = 'CUSTOMER' | 'OWNER';

export interface AuthUser {
  token: string;
  expiresAt: number;
  userId: number;
  displayName: string;
  role: Role;
}

const AUTH_KEY = 'reviewticket.auth';

// order 기능이 localStorage 를 쓰므로 인증도 맞춘다. 탭을 닫아도 로그인이 유지된다.
export function saveAuth(user: AuthUser): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function getAuth(): AuthUser | null {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_KEY);
}

// ---- 비밀번호 규칙: 서버 PasswordPolicy.java 와 동일. 두 곳을 함께 고쳐야 한다. ----
export function validatePassword(value: string): string | null {
  if (value.length < 8) return '비밀번호는 8자 이상이어야 합니다';
  if (value.length > 72) return '비밀번호는 72자 이하여야 합니다';
  if (!/[A-Z]/.test(value)) return '비밀번호에 대문자가 필요합니다';
  if (!/[a-z]/.test(value)) return '비밀번호에 소문자가 필요합니다';
  if (!/[0-9]/.test(value)) return '비밀번호에 숫자가 필요합니다';
  if (!/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/.test(value)) return '비밀번호에 특수문자가 필요합니다';
  return null;
}

// ---- API ----
// 서버 에러는 { message } 형태로 온다. 그 문구를 그대로 사용자에게 보여준다.
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? (JSON.parse(text) as unknown) : null;
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data
        ? String((data as { message: unknown }).message)
        : '요청을 처리할 수 없습니다.';
    throw new ApiError(res.status, message);
  }
  return data as T;
}

const q = (params: Record<string, string>) =>
  Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

export interface AvailabilityResponse {
  available: boolean;
  message: string;
}
export interface LoginResponse {
  token: string;
  expiresInSeconds: number;
  userId: number;
  displayName: string;
  role: Role;
}
export interface SignUpRequest {
  email: string;
  password: string;
  passwordConfirm: string;
  role: Role;
  displayName: string;
}

export const authApi = {
  checkEmail: (email: string) => request<AvailabilityResponse>('GET', `/api/auth/check-email?${q({ email })}`),
  checkName: (name: string) => request<AvailabilityResponse>('GET', `/api/auth/check-name?${q({ name })}`),
  signUp: (payload: SignUpRequest) => request<{ email: string; message: string }>('POST', '/api/auth/signup', payload),
  resend: (email: string) => request<void>('POST', `/api/auth/resend?${q({ email })}`),
  verifyStatus: (email: string) => request<{ verified: boolean }>('GET', `/api/auth/status?${q({ email })}`),
  login: (email: string, password: string) => request<LoginResponse>('POST', '/api/auth/login', { email, password }),
  requestPasswordReset: (email: string) =>
    request<{ message: string }>('POST', '/api/auth/password-reset/request', { email }),
};

/** 로그인 성공 후 역할에 맞는 첫 화면 경로. routes/index.tsx 의 경로와 맞춘다. */
export function homePathFor(role: Role): string {
  return role === 'OWNER' ? '/stores' : '/home';
}

/** 저장된 토큰이 있고 아직 만료되지 않았는가. 라우트 가드가 쓴다. */
export function isAuthenticated(): boolean {
  const auth = getAuth();
  return auth != null && auth.expiresAt > Date.now();
}

/**
 * 로그인 이후의 보호된 API 호출용. 토큰을 헤더에 붙이고, 401(만료·무효)이면
 * 저장 토큰을 버린 뒤 로그인 화면으로 보낸다.
 *
 * 로그인·회원가입 같은 공개 API 는 이걸 쓰지 않는다 — 그쪽 401 은 "비밀번호
 * 틀림" 같은 정상 결과라 로그아웃시키면 안 되기 때문이다.
 */
export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const auth = getAuth();
  const headers = new Headers(init.headers);
  if (auth) headers.set('Authorization', `Bearer ${auth.token}`);

  const res = await fetch(path, { ...init, headers });
  if (res.status === 401) {
    clearAuth();
    // 하드 이동 — 만료된 세션에서는 SPA 상태를 버리고 새로 로그인하는 게 맞다.
    if (window.location.pathname !== '/login') window.location.assign('/login');
  }
  return res;
}
