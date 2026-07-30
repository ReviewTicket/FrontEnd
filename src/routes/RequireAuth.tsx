import { Navigate, Outlet } from "react-router-dom";
import { clearAuth, getAuth, homePathFor, type Role } from "@/shared/lib/auth";

/**
 * 보호된 라우트 가드.
 *
 * - 토큰이 없거나 만료됐으면 /login 으로 보낸다.
 * - role 을 지정하면 역할이 맞지 않을 때 자기 홈으로 돌려보낸다
 *   (고객이 사장 페이지에, 사장이 고객 페이지에 들어오는 것을 막는다).
 *
 * 이게 없으면 로그인하지 않고도 URL 로 /stores, /home 등에 직접 들어올 수 있다.
 */
export function RequireAuth({ role }: { role?: Role }) {
  const auth = getAuth();
  const valid = auth != null && auth.expiresAt > Date.now();

  if (!valid) {
    if (auth) clearAuth(); // 만료된 토큰은 치운다
    return <Navigate to="/login" replace />;
  }

  if (role && auth.role !== role) {
    return <Navigate to={homePathFor(auth.role)} replace />;
  }

  return <Outlet />;
}
