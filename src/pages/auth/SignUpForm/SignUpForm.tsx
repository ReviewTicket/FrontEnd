import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { ApiError, authApi, validatePassword, type Role } from "@/shared/lib/auth";

type CheckStatus = "idle" | "good" | "bad";
interface Check {
  status: CheckStatus;
  message: string;
}
const idle: Check = { status: "idle", message: "" };

function checkColor(status: CheckStatus): string {
  if (status === "good") return "text-green-700";
  if (status === "bad") return "text-brand-900";
  return "text-ink-500";
}

export function SignUpForm({ role }: { role: Role }) {
  const navigate = useNavigate();
  const isOwner = role === "OWNER";
  const nameLabel = isOwner ? "가게 이름" : "닉네임";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [displayName, setDisplayName] = useState("");

  const [emailCheck, setEmailCheck] = useState<Check>(idle);
  const [nameCheck, setNameCheck] = useState<Check>(idle);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 가입 요청 후 인증 대기 화면으로 전환된다.
  const [pendingEmail, setPendingEmail] = useState("");
  const [resendMessage, setResendMessage] = useState("");

  // 인증 완료(=회원 생성)를 폴링한다. 확인되면 로그인 화면으로 보낸다.
  const doneRef = useRef(false);
  useEffect(() => {
    if (!pendingEmail) return;
    const timer = window.setInterval(async () => {
      try {
        const { verified } = await authApi.verifyStatus(pendingEmail);
        if (verified && !doneRef.current) {
          doneRef.current = true;
          window.clearInterval(timer);
          navigate("/login", { replace: true });
        }
      } catch {
        // 일시적 실패는 무시하고 다음 주기에 다시 시도한다.
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [pendingEmail, navigate]);

  async function runCheck(
    value: string,
    fn: (v: string) => Promise<{ available: boolean; message: string }>,
    set: (c: Check) => void,
  ) {
    if (!value.trim()) return;
    set({ status: "idle", message: "확인 중…" });
    try {
      const r = await fn(value.trim());
      set({ status: r.available ? "good" : "bad", message: r.message });
    } catch (e) {
      set({ status: "bad", message: e instanceof ApiError ? e.message : "확인에 실패했습니다." });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const pwProblem = validatePassword(password);
    if (pwProblem) return setError(pwProblem);
    if (password !== passwordConfirm) return setError("비밀번호가 서로 다릅니다");
    if (!displayName.trim()) return setError(`${nameLabel}을(를) 입력해 주세요`);

    setSubmitting(true);
    try {
      const res = await authApi.signUp({
        email,
        password,
        passwordConfirm,
        role,
        displayName: displayName.trim(),
      });
      setPendingEmail(res.email);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resend() {
    setResendMessage("발송 중…");
    try {
      await authApi.resend(pendingEmail);
      setResendMessage("인증 메일을 다시 보냈습니다.");
    } catch (e) {
      setResendMessage(e instanceof ApiError ? e.message : "재발송에 실패했습니다.");
    }
  }

  // ---- 인증 대기 화면 ----
  if (pendingEmail) {
    return (
      <div className="flex flex-col gap-6 px-5 py-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-bold text-ink-900">이메일 인증</h1>
          <p className="text-sm text-ink-700 leading-relaxed">
            <span className="font-semibold text-ink-900">{pendingEmail}</span> 로 인증 메일을 보냈습니다.
            메일의 링크를 눌러 회원가입을 완료해 주세요.
          </p>
          <p className="text-xs text-ink-500">인증이 확인되면 자동으로 로그인 화면으로 이동합니다.</p>
        </div>
        <Button type="button" variant="secondary" fullWidth size="large" onClick={resend}>
          인증 메일 재발송
        </Button>
        {resendMessage && <p className="text-xs text-ink-700">{resendMessage}</p>}
      </div>
    );
  }

  // ---- 가입 폼 ----
  return (
    <div className="flex flex-col gap-6 px-5 py-8">
      <h1 className="text-xl font-bold text-ink-900">{isOwner ? "사장님 회원가입" : "고객 회원가입"}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Input
            label="이메일"
            type="email"
            placeholder="이메일을 입력하세요"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailCheck(idle);
            }}
            required
          />
          <div className="flex items-center justify-between gap-2">
            <span className={`text-xs ${checkColor(emailCheck.status)}`}>{emailCheck.message}</span>
            <Button type="button" variant="ghost" size="small" onClick={() => runCheck(email, authApi.checkEmail, setEmailCheck)}>
              중복 확인
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Input
            label="비밀번호"
            type="password"
            placeholder="대문자·소문자·숫자·특수문자 포함 8자 이상"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Input
          label="비밀번호 확인"
          type="password"
          placeholder="비밀번호를 다시 입력하세요"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          error={passwordConfirm && passwordConfirm !== password ? "비밀번호가 서로 다릅니다" : undefined}
          required
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label={nameLabel}
            type="text"
            placeholder={isOwner ? "손님에게 보일 가게 이름" : "활동용 닉네임"}
            maxLength={32}
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setNameCheck(idle);
            }}
            required
          />
          <div className="flex items-center justify-between gap-2">
            <span className={`text-xs ${checkColor(nameCheck.status)}`}>{nameCheck.message}</span>
            <Button type="button" variant="ghost" size="small" onClick={() => runCheck(displayName, authApi.checkName, setNameCheck)}>
              중복 확인
            </Button>
          </div>
        </div>

        {error && <p className="text-xs text-brand-900" role="alert">{error}</p>}

        <Button type="submit" fullWidth size="large" disabled={submitting}>
          {submitting ? "가입 중…" : "회원가입"}
        </Button>
      </form>

      <button
        type="button"
        onClick={() => navigate("/login")}
        className="text-center text-sm text-ink-700 hover:text-brand-800"
      >
        이미 계정이 있으신가요? 로그인
      </button>
    </div>
  );
}
