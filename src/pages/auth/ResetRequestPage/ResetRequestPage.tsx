import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { ApiError, authApi } from "@/shared/lib/auth";

export function ResetRequestPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await authApi.requestPasswordReset(email);
      // 서버는 이메일 존재 여부와 무관하게 성공을 준다 (계정 열거 방지).
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-6 px-5 py-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-bold text-ink-900">메일을 확인해 주세요</h1>
          <p className="text-sm text-ink-700 leading-relaxed">
            입력하신 이메일이 가입돼 있다면 비밀번호 재설정 메일을 보냈습니다. 메일의 링크를 눌러 새 비밀번호를 설정해 주세요.
          </p>
        </div>
        <Button type="button" variant="secondary" fullWidth size="large" onClick={() => navigate("/login")}>
          로그인으로 돌아가기
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-5 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-bold text-ink-900">비밀번호 찾기</h1>
        <p className="text-sm text-ink-700">가입한 이메일로 재설정 링크를 보내드립니다.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="이메일"
          type="email"
          placeholder="이메일을 입력하세요"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {error && <p className="text-xs text-brand-900" role="alert">{error}</p>}
        <Button type="submit" fullWidth size="large" disabled={submitting}>
          {submitting ? "전송 중…" : "재설정 메일 받기"}
        </Button>
      </form>

      <button
        type="button"
        onClick={() => navigate("/login")}
        className="text-center text-sm text-ink-700 hover:text-brand-800"
      >
        로그인으로 돌아가기
      </button>
    </div>
  );
}
