# ReviewTicket Frontend

리뷰 이벤트를 **티켓 보증금**으로 바꾸는 서비스의 프론트엔드입니다. 팀에서 만든 디자인 위에 **로그인 · 회원가입 · 비밀번호 찾기**의 실제 동작(백엔드 연결)을 붙였습니다.

## 기술 스택

| 항목 | 사용 |
| --- | --- |
| 언어 | TypeScript (strict, `verbatimModuleSyntax`) |
| 프레임워크 | React 19 |
| 빌드 | Vite 8 |
| 라우팅 | react-router-dom 7 |
| 스타일 | Tailwind CSS 4 + 디자인 토큰(`src/index.css`) |
| 아이콘 | lucide-react |
| 린트 | oxlint |

## 실행 방법

### 1. 사전 준비
- Node.js 20 이상 (개발 확인은 24)
- **백엔드가 실행 중이어야 로그인·회원가입이 동작합니다.** 프론트는 화면만 담당하고 데이터는 API로 받습니다.

### 2. 설치·실행

```bash
git clone https://github.com/ReviewTicket/review_ticket_front.git
cd review_ticket_front
git switch Yujin
npm install        # 최초 1회
npm run dev
```

터미널에 뜨는 `Local: http://localhost:5173/` 로 접속합니다. 첫 화면은 `/login` 으로 이동합니다.

> **PowerShell 에서 `npm.ps1 을 로드할 수 없습니다` 오류가 나면** 실행 정책 때문입니다. 한 번만:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

### 3. 백엔드 연결 (중요)

`/api/...` 요청은 Vite 프록시를 통해 백엔드로 갑니다. 대상은 `vite.config.ts` 에 있습니다.

```ts
server: { proxy: { '/api': 'http://localhost:8080' } }
```

- **백엔드를 자기 PC에서 띄운 경우** → 그대로 두면 됩니다.
- **팀 공용 백엔드를 쓰는 경우** → Tailscale 에 연결한 뒤 위 주소를 공용 서버 주소로 바꿉니다.
  ```ts
  server: { proxy: { '/api': '<팀 공용 서버 주소>' } }
  ```
  공용 서버 주소·Tailscale 연결 안내는 팀 노션 **기술 스택 → BackEnd** 문서를 참고하세요.

### 4. 테스트 계정

테스트용 고객·사장 계정은 팀 노션 **기술 스택 → BackEnd** 문서를 참고하세요.

## 이번에 연결된 기능

| 화면 | 동작 |
| --- | --- |
| 온보딩 | 고객/사장 선택 → 각 회원가입 페이지로 |
| 로그인 | `POST /api/auth/login`. 성공 시 토큰을 `localStorage`(`reviewticket.auth`)에 저장하고 역할별 화면으로 이동 |
| 회원가입 (고객·사장) | 이메일·이름 중복 확인, 비밀번호 규칙 검사, 가입 요청 후 인증 대기 → 이메일 인증이 확인되면 로그인 화면으로 |
| 비밀번호 찾기 | 이메일 입력 → 재설정 메일 발송 요청 |

- **회원가입은 이메일 인증 전까지 회원이 생기지 않습니다.** 인증 메일의 링크(백엔드가 직접 응답하는 페이지)에서 버튼을 눌러야 가입이 완료됩니다. 프론트는 `GET /api/auth/status` 를 폴링하다 완료되면 넘어갑니다.
- **비밀번호 재설정**도 메일 링크 페이지(백엔드 응답)에서 인증 후 새 비밀번호를 정합니다.
- **아이디(이메일) 찾기**는 백엔드에 기능이 없어 "관리자 문의" 안내만 표시합니다.

## 구조

```
src/
├─ app/                 진입점 (BrowserRouter)
├─ routes/              라우트 정의
├─ pages/
│  ├─ auth/             온보딩 · 로그인 · 회원가입 · 비밀번호 찾기
│  │  ├─ OnboardingPage       역할 선택
│  │  ├─ LoginPage            로그인
│  │  ├─ SignUpForm           고객·사장 공용 회원가입 폼
│  │  ├─ CustomerSignUpPage   SignUpForm(role=CUSTOMER)
│  │  ├─ OwnerSignUpPage      SignUpForm(role=OWNER)
│  │  └─ ResetRequestPage     비밀번호 재설정 요청
│  ├─ customer/         고객 화면 (홈 · 주문 · 주문내역) — 팀 디자인
│  └─ owner/            사장 화면 (가게 · 메뉴 · 리뷰) — 아직 뼈대
└─ shared/
   ├─ lib/auth.ts       ★ 인증 공용 모듈 (API · 토큰 저장 · 비밀번호 규칙)
   ├─ ui/               Button · Input · Card · Modal 등 디자인 컴포넌트
   ├─ layout/           AuthLayout · CustomerLayout · OwnerLayout
   ├─ hooks/            공용 훅
   └─ types/            도메인 타입
```

### 설계 노트

- **역할(role)은 URL로 전달합니다.** `/signup/customer` · `/signup/owner` 로 갈리고, 각 페이지가 `<SignUpForm role="..." />` 로 값을 들고 있다가 가입 요청에 실어 보냅니다. 저장하지 않으므로 새로고침해도 URL에 남아 유지됩니다.
- **인증 API·토큰·비밀번호 규칙은 `src/shared/lib/auth.ts` 한곳에** 모았습니다. 로그인·회원가입·재설정 페이지가 공유합니다. 비밀번호 규칙은 서버 `PasswordPolicy.java` 와 동일하니 바꿀 때 두 곳을 함께 고칩니다.
- 로그인 성공 시 저장하는 키는 `reviewticket.auth` (`localStorage`) 입니다.

## 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사(`tsc -b`) 후 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | oxlint |

## 아직 없는 것

사장 화면(가게·메뉴·리뷰 관리)은 뼈대만 있고, 고객 주문·리뷰 화면은 디자인은 있으나 API가 아직 연결되지 않았습니다. 현재 백엔드와 연결된 범위는 **로그인 · 회원가입 · 비밀번호 찾기**까지입니다.
