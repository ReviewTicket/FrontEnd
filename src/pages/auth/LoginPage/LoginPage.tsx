import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/Button";
import { ApiError, authApi, homePathFor, saveAuth } from "@/shared/lib/auth";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const res = await authApi.login(email, password);
      saveAuth({
        token: res.token,
        expiresAt: Date.now() + res.expiresInSeconds * 1000,
        userId: res.userId,
        displayName: res.displayName,
        role: res.role,
      });
      navigate(homePathFor(res.role), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 px-5 py-8">
      <form onSubmit={handleLogin} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-xs font-semibold text-ink-900">
            이메일
          </label>
          <input
            id="email"
            type="email"
            placeholder="이메일을 입력하세요"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 rounded-lg border border-line-100 px-3 py-2 text-sm placeholder-ink-500 focus:border-brand-800 focus:outline-none"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-xs font-semibold text-ink-900">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            placeholder="비밀번호를 입력하세요"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 rounded-lg border border-line-100 px-3 py-2 text-sm placeholder-ink-500 focus:border-brand-800 focus:outline-none"
            required
          />
        </div>

        {error && <p className="text-xs text-brand-900" role="alert">{error}</p>}
        {notice && <p className="text-xs text-ink-700">{notice}</p>}

        <Button type="submit" fullWidth size="large" disabled={submitting}>
          {submitting ? "로그인 중…" : "로그인하기"}
        </Button>
      </form>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/onboarding")}
          className="flex-1 text-center text-sm text-ink-700 hover:text-brand-800"
        >
          회원가입하기
        </button>
        <div className="h-5 border-r border-line-100" />
        <button
          type="button"
          onClick={() => setNotice("아이디(이메일) 찾기는 준비 중입니다. 관리자에게 문의해 주세요.")}
          className="flex-1 text-center text-sm text-ink-700 hover:text-brand-800"
        >
          아이디찾기
        </button>
        <div className="h-5 border-r border-line-100" />
        <button
          type="button"
          onClick={() => navigate("/reset-password")}
          className="flex-1 text-center text-sm text-ink-700 hover:text-brand-800"
        >
          비밀번호찾기
        </button>
      </div>
    </div>
  );
}
