# [CODE-ON] Buffer Overflow Interactive Security Simulator

> **Interactive Memory Security & Secure Coding Kiosk Web Application**  
> Built for high school club booths, IT festivals, and hands-on cybersecurity demonstrations. Visitors sit at the kiosk, interact with a simulated IT admin login portal, and experience **how a Buffer Overflow vulnerability works—and how Secure Coding prevents it—in under 60 seconds.**

---

## 🌐 Language / 언어 선택
- [English Documentation (Top)](#-overview)
- [한국어 문서 (아래로 이동 / Scroll Down)](#-코드온-버퍼-오버플로우-메모리-보안-인터랙티브-체험-키오스크)

---

## 📌 Overview

> **Note:** The application's user interface (buttons, memory labels, modals, and demo narrations) is built in **Korean (한국어)**.  
> This project was developed with AI assistance using **Google Antigravity**.

Many students hear about "Buffer Overflow" in theory, but rarely see what actually happens inside server memory.  
This standalone web application visualizes a classic **10-byte fixed-size password buffer (`char password[10]`)** placed right next to an **administrator privilege flag (`int admin_flag`)** in memory.

- When a user enters **10 characters or fewer**, the input stays safely inside `password[10]`.
- When an attacker enters **more than 10 characters** (e.g., `HACKER_ATTACK_99`, 16 chars) **without** server-side length validation, the extra characters spill over into `admin_flag`, flipping it from `0 (Locked)` to non-zero (`ACK_` / `Unlocked!`) and granting **unauthorized admin access without knowing the password**.
- When the **Security Patch (10-char limit check)** is enabled, excess input is blocked at the gate, keeping `admin_flag` safely at `0 (Locked)`.

---

## 🖥️ Local Execution Screenshots

All screenshots below were captured directly from the locally running app at `http://localhost:5173`.

### 1. Home Screen (Mode Selection)
Visitors choose between **1. Watch Principle (Demo Mode)** and **2. Try Hacking Yourself (Practice Mode)**.

![Home Screen](docs/screenshots/01-home.png)

### 2. Demo Mode — Scene 2: 16-Character Buffer Overflow
Auto-playing demonstration showing C-style memory code (`char password[10]`, `int admin_flag`) alongside real-time 10-slot memory visualization. Entering `HACKER_ATTACK_99` overflows the 10-byte buffer and overwrites `admin_flag` with `ACK_`.

![Demo Mode Overflow](docs/screenshots/02-demo-overflow.png)

### 3. Practice Mode — Step 2: Live Memory Overflow
In hands-on Practice Mode with **Security Patch OFF**, typing `HACKER_ATTACK_99` (`16 / 10 chars`) fills all 10 buffer slots (`H A C K E R _ A T T`) and visibly overwrites the adjacent **Admin Switch** with `A C K _` (`Unlocked!`).

![Practice Mode Overflow Memory](docs/screenshots/03-practice-overflow-memory.png)

### 4. Practice Mode — Step 2: Hacking Success Modal
After clicking Login and completing the 3-second server verification countdown, the simulator displays the **Hacking Success!** modal with confetti and sound effects, explaining how the overflowed bytes (`ACK_99`) bypassed authentication.

![Practice Mode Hacking Success Modal](docs/screenshots/04-practice-overflow-modal.png)

### 5. Practice Mode — Step 3: Security Patch Active (Defense)
Switching **Security Patch ON** activates input-length validation (`🛡️ Shield Active: Block > 10 chars`). Even when `HACKER_ATTACK_99` is entered, the server buffer is capped at 10 slots and `admin_flag` remains `0 0 0 0 (Locked)`.

![Practice Mode Security Patch Memory](docs/screenshots/05-practice-patch-memory.png)

### 6. Practice Mode — Step 3: Defense Success Modal
Submitting the payload with the Security Patch enabled results in **Defense Success! Hacking Blocked**, confirming that `admin_flag` stayed `0 (Locked)`.

![Practice Mode Defense Success Modal](docs/screenshots/06-practice-patch-modal.png)

---

## 🎮 3-Step Hands-On Experience Flow

1. **Step 1 — Normal Login Attempt**
   - Type a short password (e.g., `1234`, 4 characters) and click **Login**.
   - Fits within the 10-byte buffer; rejected cleanly as a password mismatch.
2. **Step 2 — Buffer Overflow Attack (No Password Needed!)**
   - Type any string **longer than 10 characters** (e.g., `HACKER_ATTACK_99`) and click **Login**.
   - Characters beyond index 10 overflow into the adjacent `admin_flag` memory block, forcing an **Admin Login Bypass**.
3. **Step 3 — Server Security Patch Verification**
   - Toggle the **Server Input Length Validation Patch** switch to **ON**.
   - Submit the exact same 16-character payload; the server filter blocks overflow at the entry point, keeping `admin_flag` locked.
4. **Kiosk-Friendly Features**
   - Built-in **Web Audio API** synthesized sound effects (keyclicks, alarm, success chime, mute toggle).
   - **60-second idle auto-reset** in Practice Mode so the booth is always ready for the next visitor.
   - **Fullscreen / App-mode** support via `run.bat` for distraction-free exhibition displays.

---

## 💻 Verified Local Environment & Tech Stack

Tested and verified on the following local environment:

| Component | Installed / Configured Version |
| :--- | :--- |
| **Operating System** | Windows 11 (`Microsoft Windows NT 10.0.26200.0`) |
| **Node.js** | `v24.15.0` |
| **npm** | `11.12.1` |
| **Git** | `git version 2.56.1.windows.2` |
| **React / React DOM** | `^19.3.1` |
| **Vite** | `^8.3.6` |
| **TypeScript** | `~7.0.2` |
| **Tailwind CSS** | `^3.4.19` |
| **Lucide React** | `^1.70.0` |
| **Canvas Confetti** | `^1.9.4` |
| **Oxlint** | `^1.90.0` |

---

## 📁 Project Structure

```text
overflow/
├── docs/
│   └── screenshots/                # Local execution screenshots used in README
│       ├── 01-home.png
│       ├── 02-demo-overflow.png
│       ├── 03-practice-overflow-memory.png
│       ├── 04-practice-overflow-modal.png
│       ├── 05-practice-patch-memory.png
│       └── 06-practice-patch-modal.png
├── public/                         # Static public assets (favicon, icons)
├── src/
│   ├── App.tsx                     # Main simulator UI, memory visualization, Demo & Practice modes
│   ├── App.css                     # Component styles
│   ├── index.css                   # Tailwind CSS entry
│   └── main.tsx                    # React root mount
├── index.html                      # HTML entry point
├── package.json                    # Scripts and dependencies
├── run.bat                         # Windows 11 one-click kiosk launcher (Edge/Chrome --app mode)
├── tailwind.config.js              # Tailwind configuration
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite dev server config (port 5173, host: true)
```

---

## 🚀 How to Run Locally

### Option 1: One-Click Kiosk Mode (Windows 11)
Double-click `run.bat` in the project root. It automatically:
1. Checks and installs `node_modules` if missing (`npm install`).
2. Starts the Vite dev server on `http://localhost:5173`.
3. Launches Microsoft Edge or Google Chrome in frameless `--app` kiosk mode.

### Option 2: Standard Development & Build Commands
```powershell
# 1. Install dependencies
npm install

# 2. Start local development server (http://localhost:5173)
npm run dev

# 3. Run linter
npm run lint

# 4. Build for production
npm run build

# 5. Preview production build locally
npm run preview
```

---
---

# [코드온] 버퍼 오버플로우 메모리 보안 인터랙티브 체험 키오스크

> **메모리 보안 및 시큐어 코딩 인터랙티브 체험 웹 애플리케이션**  
> 고등학교 동아리 부스, IT 축제, 정보보안 체험 행사에서 관람객이 직접 **관리자 포털 로그인 콘솔**을 조작해보며 **버퍼 오버플로우(Buffer Overflow) 취약점의 원리와 시큐어 코딩 방어법을 1분 만에 체감**할 수 있도록 제작된 단독 구동 웹 애플리케이션입니다.

---

## 📌 프로젝트 개요

> **참고:** 이 시스템의 모든 사용자 인터페이스(버튼, 메모리 레이블, 결과 모달, 시연 설명 등)는 **한국어(Korean)**로 제작되었습니다.  
> 이 프로젝트는 **Google Antigravity** AI 어시스턴트의 도움을 받아 제작되었습니다.

많은 학생들이 '버퍼 오버플로우'를 이론으로만 배우고, 실제로 서버 메모리 내부에서 어떤 일이 벌어지는지는 눈으로 보기 어렵습니다.  
이 시뮬레이터는 메모리 상에 나란히 배치된 **10칸짜리 고정 크기 비밀번호 버퍼(`char password[10]`)**와 **관리자 권한 스위치(`int admin_flag`)**를 실시간으로 시각화합니다.

- **10자 이하 입력 시**: 입력값이 `password[10]` 공간 안에 안전하게 들어갑니다.
- **서버 길이 검사 없이 10자 초과 입력 시** (예: `HACKER_ATTACK_99`, 16자): 10칸을 넘친 글자가 바로 옆 `admin_flag` 메모리 칸을 덮어써서(`0 (잠김)` ➔ `ACK_ (열림!)`), **비밀번호를 몰라도 관리자 권한을 탈취**하게 됩니다.
- **보안 패치(10자 초과 차단) ON 시**: 서버 입구에서 길이 초과 입력을 즉시 차단하여 `admin_flag`가 안전하게 `0 (잠김)` 상태로 유지됩니다.

---

## 🖥️ 로컬 실행 스크린샷

아래 모든 스크린샷은 로컬 서버(`http://localhost:5173`)를 직접 실행하여 촬영한 실제 화면입니다.

### 1. 메인 홈 화면 (모드 선택)
관람객이 **1. 원리 보기 (시연 모드)** 또는 **2. 직접 해보기 (체험 모드)**를 선택할 수 있는 시작 화면입니다.

![홈 화면](docs/screenshots/01-home.png)

### 2. 시연 모드 — 장면 2: 16자 버퍼 오버플로우
C 스타일 메모리 코드(`char password[10]`, `int admin_flag`)와 10칸 버퍼 상태를 함께 보여주는 자동 시연 화면입니다. `HACKER_ATTACK_99` 입력 시 10칸을 초과한 문자열이 `admin_flag`를 `ACK_`로 덮어쓰는 과정을 한눈에 확인할 수 있습니다.

![시연 모드 오버플로우](docs/screenshots/02-demo-overflow.png)

### 3. 직접 체험 모드 — 2단계: 실시간 메모리 오버플로우
**길이 검사 OFF** 상태에서 `HACKER_ATTACK_99` (`16 / 10자`)를 입력하면, 서버 메모리 10칸(`H A C K E R _ A T T`)이 가득 찬 뒤 넘친 글자가 **관리자 스위치**를 `A C K _` (`열림!`) 상태로 덮어쓰는 모습이 실시간으로 표시됩니다.

![직접 체험 오버플로우 메모리](docs/screenshots/03-practice-overflow-memory.png)

### 4. 직접 체험 모드 — 2단계: 해킹 성공 결과 모달
로그인 버튼을 누르고 3초 서버 검증 카운트다운이 끝나면, 폭죽(Confetti) 및 효과음과 함께 **"해킹 성공! 관리자 문이 열렸습니다"** 모달이 표시되어 원리를 직관적으로 설명합니다.

![직접 체험 해킹 성공 모달](docs/screenshots/04-practice-overflow-modal.png)

### 5. 직접 체험 모드 — 3단계: 보안 패치 작동 상태 (방어)
**보안 패치 스위치 ON**(`🛡️ 방패 작동 중 (10자 초과 차단)`)으로 전환하면, 똑같이 `HACKER_ATTACK_99`를 입력해도 서버 메모리가 10칸에서 안전하게 차단되며 관리자 스위치가 `0 0 0 0 (잠김)` 상태를 유지합니다.

![직접 체험 보안 패치 메모리](docs/screenshots/05-practice-patch-memory.png)

### 6. 직접 체험 모드 — 3단계: 방어 성공 결과 모달
보안 패치가 켜진 상태에서 로그인을 시도하면 **"방어 성공! 해킹이 차단되었습니다"** 모달이 나타나 시큐어 코딩(입력 길이 검증)의 중요성을 확인시켜 줍니다.

![직접 체험 방어 성공 모달](docs/screenshots/06-practice-patch-modal.png)

---

## 🎮 직접 해보는 3단계 침투 실습 흐름

1. **1단계: 일반 로그인 시도**
   - 짧은 비밀번호(예: `1234`, 4자)를 입력하고 `[로그인 시도]` 클릭 ➔ 10칸 버퍼 내에 정상 저장되며 비밀번호 불일치로 차단됨
2. **2단계: 버퍼 오버플로우 침투 해킹 (비밀번호 불필요)**
   - 비밀번호를 몰라도 아무 문자나 **10글자 넘게** 길게 입력(예: `HACKER_ATTACK_99`) 후 `[로그인 시도]` 클릭
   - 10칸을 초과한 데이터가 인접한 **관리자 스위치(`admin_flag`)**를 덮어써서 **관리자 문 강제 열림(침투 성공)!**
3. **3단계: 서버 보안 패치 검증**
   - 상단의 **보안 패치 스위치**를 `ON`으로 전환
   - 동일한 16글자 데이터를 입력해도 서버 필터가 입구에서 초과 입력을 막아 `admin_flag`가 `0 (잠김)`으로 안전하게 보호됨
4. **부스 키오스크 편의 기능**
   - **Web Audio API** 기반 효과음(키보드 타건음, 해킹 경보음, 성공 팡파르, 음소거 토글) 내장
   - **60초 무조작 시 자동 초기화**: 다음 관람객을 위해 체험 화면이 자동으로 초기 상태로 리셋
   - **`run.bat` 원클릭 실행**: 주소창 없는 깔끔한 앱 모드(`--app`)로 즉시 부스 화면 구성

---

## 💻 로컬 실행 환경 및 기술 스택 버전

이 프로젝트가 검증된 로컬 컴퓨터 환경 및 패키지 버전 정보입니다:

| 구분 | 설치 / 설정 버전 |
| :--- | :--- |
| **운영체제 (OS)** | Windows 11 (`Microsoft Windows NT 10.0.26200.0`) |
| **Node.js** | `v24.15.0` |
| **npm** | `11.12.1` |
| **Git** | `git version 2.56.1.windows.2` |
| **React / React DOM** | `^19.3.1` |
| **Vite** | `^8.3.6` |
| **TypeScript** | `~7.0.2` |
| **Tailwind CSS** | `^3.4.19` |
| **Lucide React** | `^1.70.0` |
| **Canvas Confetti** | `^1.9.4` |
| **Oxlint** | `^1.90.0` |

---

## 📁 프로젝트 구조

```text
overflow/
├── docs/
│   └── screenshots/                # README에 포함된 로컬 실행 스크린샷
│       ├── 01-home.png
│       ├── 02-demo-overflow.png
│       ├── 03-practice-overflow-memory.png
│       ├── 04-practice-overflow-modal.png
│       ├── 05-practice-patch-memory.png
│       └── 06-practice-patch-modal.png
├── public/                         # 정적 리소스 (favicon, icons)
├── src/
│   ├── App.tsx                     # 메인 시뮬레이터 UI, 메모리 시각화, 시연/체험 모드 로직
│   ├── App.css                     # 컴포넌트 스타일
│   ├── index.css                   # Tailwind CSS 엔트리
│   └── main.tsx                    # React 루트 마운트
├── index.html                      # HTML 엔트리 포인트
├── package.json                    # 스크립트 및 의존성 목록
├── run.bat                         # Windows 11 원클릭 키오스크 실행기 (Edge/Chrome --app 모드)
├── tailwind.config.js              # Tailwind 설정
├── tsconfig.json                   # TypeScript 설정
└── vite.config.ts                  # Vite 개발 서버 설정 (포트 5173, host: true)
```

---

## 🚀 로컬 실행 방법

### 방법 1: 원클릭 키오스크 모드 실행 (Windows 11)
프로젝트 폴더의 `run.bat` 파일을 더블 클릭하면 다음 작업이 자동으로 실행됩니다:
1. `node_modules` 존재 여부 확인 및 미설치 시 `npm install` 자동 실행
2. 로컬 Vite 서버(`http://localhost:5173`) 백그라운드 실행
3. Microsoft Edge 또는 Google Chrome을 주소창 없는 앱 모드(`--app`)로 자동 실행

### 방법 2: 터미널에서 직접 개발/빌드 실행
```powershell
# 1. 의존성 패키지 설치
npm install

# 2. 로컬 개발 서버 실행 (http://localhost:5173)
npm run dev

# 3. 코드 린트 검사
npm run lint

# 4. 프로덕션 빌드
npm run build

# 5. 프로덕션 빌드 로컬 미리보기
npm run preview
```
