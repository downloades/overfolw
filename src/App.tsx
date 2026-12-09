import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  LogIn,
  AlertTriangle,
  Server,
  Activity,
  Terminal,
  Database,
  ArrowRight,
  UserCheck,
  Zap,
  Info,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

type StepId = 1 | 2 | 3;

interface ResultModalData {
  isOpen: boolean;
  step: StepId;
  type: 'mismatch' | 'overflow' | 'blocked';
  title: string;
  badge: string;
  badgeColor: string;
  explanationTitle: string;
  explanationContent: React.ReactNode;
  cards: {
    label: string;
    value: string;
    status: string;
    statusColor: string;
    icon: 'db' | 'alert' | 'patch' | 'check';
  }[];
}

export default function App() {
  // 현재 진행 중인 체험 단계 (1: 일반 로그인 시도, 2: 오버플로우 침투, 3: 보안 패치 방어)
  const [currentStep, setCurrentStep] = useState<StepId>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [securityPatch, setSecurityPatch] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // 3초 딜레이 처리 상태
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);

  // 3가지 결과에 대한 전용 결과 모달
  const [resultModal, setResultModal] = useState<ResultModalData | null>(null);

  // 하단 상태 메시지
  const [statusMessage, setStatusMessage] = useState<{
    type: 'idle' | 'success_normal' | 'success_overflow' | 'error_mismatch' | 'blocked';
    title: string;
    description: string;
  }>({
    type: 'idle',
    title: '1단계 미션: 일반 로그인 실패 체험',
    description: '10자 이하의 짧은 비밀번호(예: 1234)를 입력하고 로그인해보세요.'
  });

  const [, setIdleSeconds] = useState<number>(0);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const processTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Audio Context
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtxClass();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playKeySound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600 + Math.random() * 200, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // ignore
    }
  };

  const playSuccessSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.12, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.25);
      });
    } catch {
      // ignore
    }
  };

  const playHackingAlarm = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      [350, 480, 350, 480, 700].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.08, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.12);
      });
    } catch {
      // ignore
    }
  };

  const playFailSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // ignore
    }
  };

  const playBlockSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(250, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // ignore
    }
  };

  // 60초 무조작 시 자동 리셋
  useEffect(() => {
    const timer = setInterval(() => {
      setIdleSeconds((prev) => {
        if (prev >= 60 && resultModal?.isOpen) {
          handleResetAll();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    const resetIdle = () => setIdleSeconds(0);
    window.addEventListener('click', resetIdle);
    window.addEventListener('keydown', resetIdle);

    return () => {
      clearInterval(timer);
      window.removeEventListener('click', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, [resultModal]);

  // 스텝 변경 시 기본 설정 및 가이드 안내
  const switchStep = (step: StepId) => {
    if (isProcessing) return;
    setCurrentStep(step);
    setPassword('');
    setResultModal(null);

    if (step === 1) {
      setSecurityPatch(false);
      setStatusMessage({
        type: 'idle',
        title: '1단계: 일반 로그인 실패 체험',
        description: '짧은 비밀번호(예: 1234)를 입력하고 [로그인]을 눌러 정상 시스템의 차단 동작을 확인해보세요.'
      });
    } else if (step === 2) {
      setSecurityPatch(false);
      setStatusMessage({
        type: 'idle',
        title: '2단계: 버퍼 오버플로우 침투 공격',
        description: '보안 패치가 꺼진 상태에서 10글자를 초과하는 긴 문자열을 입력하고 [로그인]을 눌러보세요!'
      });
    } else if (step === 3) {
      setSecurityPatch(true);
      setStatusMessage({
        type: 'idle',
        title: '3단계: 보안 패치 방어 확인',
        description: '보안 패치가 켜진 상태입니다. 다시 10자 초과 데이터를 입력하고 안전하게 방어되는지 확인하세요.'
      });
    }

    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  const BUFFER_LIMIT = 10;
  const AUTH_FLAG_LIMIT = 4;

  // 실시간 메모리 상태 계산
  const passwordSlots: { char: string; filled: boolean; index: number }[] = [];
  for (let i = 0; i < BUFFER_LIMIT; i++) {
    if (i < password.length) {
      passwordSlots.push({
        char: password[i],
        filled: true,
        index: i
      });
    } else {
      passwordSlots.push({
        char: '',
        filled: false,
        index: i
      });
    }
  }

  // 넘친 글자 계산 (보안 패치가 OFF일 때만 인접 권한 플래그를 오염)
  const overflowChars: string[] = [];
  if (!securityPatch && password.length > BUFFER_LIMIT) {
    for (let i = BUFFER_LIMIT; i < password.length && i < BUFFER_LIMIT + AUTH_FLAG_LIMIT; i++) {
      overflowChars.push(password[i]);
    }
  }

  const isPrivilegeOverwritten = !securityPatch && password.length > BUFFER_LIMIT;

  // 로그인 시도 핸들러 (3초 지연 후 결과 모달 띄우기)
  const handleLoginSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isProcessing) return;

    if (!password) {
      setStatusMessage({
        type: 'error_mismatch',
        title: '비밀번호를 입력해주세요',
        description: '테스트할 비밀번호를 직접 타이핑하거나 아래의 퀵 입력 버튼을 눌러보세요.'
      });
      playFailSound();
      return;
    }

    // 3초 카운트다운 및 처리 상태 시작
    setIsProcessing(true);
    setCountdown(3);

    // 오버플로우 공격 시도시 즉각적인 경보 효과 연출
    if (!securityPatch && password.length > BUFFER_LIMIT) {
      setShake(true);
      playHackingAlarm();
      setTimeout(() => setShake(false), 600);
      setStatusMessage({
        type: 'success_overflow',
        title: '⚡ 메모리 침범 및 오버플로우 분석 중... (3초)',
        description: '입력 버퍼 10자를 초과한 페이로드가 인접 권한 플래그(Admin Flag)를 덮어쓰고 있습니다.'
      });
    } else if (securityPatch && password.length > BUFFER_LIMIT) {
      playBlockSound();
      setStatusMessage({
        type: 'blocked',
        title: '🛡️ 입력 길이 검증 로직 실행 중... (3초)',
        description: '서버 보안 필터가 10자 초과 데이터 유입을 실시간 감지하여 차단 절차를 진행합니다.'
      });
    } else {
      playKeySound();
      setStatusMessage({
        type: 'error_mismatch',
        title: '🔐 서버 인증 검증 및 해시 대조 중... (3초)',
        description: '입력된 비밀번호를 서버 인증 데이터베이스와 대조하고 메모리 무결성을 확인합니다.'
      });
    }

    // 1초마다 카운트다운 감소
    let remaining = 3;
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    countdownIntervalRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdown(remaining);
      } else {
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      }
    }, 1000);

    // 정확히 3초(3000ms) 뒤 결과 창 오픈!
    if (processTimerRef.current) clearTimeout(processTimerRef.current);
    processTimerRef.current = setTimeout(() => {
      setIsProcessing(false);
      setCountdown(0);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

      // 케이스 1: 보안 패치 적용 상태에서 10자 초과 입력 (Step 3 방어 성공)
      if (securityPatch && password.length > BUFFER_LIMIT) {
        playBlockSound();
        setCompletedSteps((prev) => Array.from(new Set([...prev, 3])));
        setStatusMessage({
          type: 'blocked',
          title: '🛡️ 접근 차단 (Security Length Filter)',
          description: `서버의 입력 길이 검증 보안 정책에 의해 10자를 초과한 데이터(${password.length}자)가 원천 차단되었습니다.`
        });

        // Step 3 전용 방어 결과 창
        setResultModal({
          isOpen: true,
          step: 3,
          type: 'blocked',
          title: '보안 패치 방어 완료! 버퍼 침투 원천 차단',
          badge: 'DEFENSE VERIFIED',
          badgeColor: 'bg-cyan-950 text-cyan-300 border-cyan-500/40',
          explanationTitle: '보안 패치는 어떻게 오버플로우를 막았을까요?',
          explanationContent: (
            <>
              서버에 <strong>입력 길이 검증 로직(Length Verification Policy)</strong>이 활성화되었습니다.<br />
              비밀번호 버퍼 한도인 <strong>10자를 초과하는 비정상 데이터</strong>가 들어왔을 때, 인접한 Admin Flag 메모리를 침범하기 전에 서버가 입력을 사전 거부하였습니다.<br />
              이처럼 <strong>경계 검사(Boundary Check / strncpy)</strong>를 적용하는 것이 버퍼 오버플로우를 막는 가장 안전한 방어법입니다.
            </>
          ),
          cards: [
            {
              label: 'BOUNDARY CHECK',
              value: '길이 필터링 정상 작동',
              status: 'STATUS: ACTIVE',
              statusColor: 'text-cyan-400',
              icon: 'patch'
            },
            {
              label: 'MEMORY INTEGRITY',
              value: '메모리 오염 0% 방어',
              status: 'FLAG SAFE: 0 (LOCKED)',
              statusColor: 'text-emerald-400',
              icon: 'check'
            },
            {
              label: 'SYSTEM DEFENSE',
              value: 'CVE-BOF 패치 적용 완료',
              status: 'PROTECTED BY SHIELD',
              statusColor: 'text-cyan-400',
              icon: 'alert'
            }
          ]
        });
        return;
      }

      // 케이스 2: 오버플로우 공격 성공 (Step 2 취약점 익스플로잇 - 사용자가 첨부한 바로 그 창!)
      if (!securityPatch && password.length > BUFFER_LIMIT) {
        playSuccessSound();
        confetti({
          particleCount: 90,
          spread: 85,
          origin: { y: 0.5 },
          colors: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6']
        });
        setCompletedSteps((prev) => Array.from(new Set([...prev, 2])));
        setStatusMessage({
          type: 'success_overflow',
          title: '🔓 [CRITICAL] 관리자 권한 우회 획득!',
          description: '비밀번호는 일치하지 않지만, 초과 입력된 데이터가 관리자 승인 플래그(Admin Flag)를 강제로 활성화했습니다.'
        });

        // Step 2 전용 오버플로우 결과 창 (사진과 100% 동일한 컨텐츠)
        setResultModal({
          isOpen: true,
          step: 2,
          type: 'overflow',
          title: '메인 시스템 최고 관리자(Root) 권한 획득 성공!',
          badge: 'ROOT ACCESS GRANTED',
          badgeColor: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
          explanationTitle: '왜 비밀번호를 몰라도 시스템이 열렸을까요?',
          explanationContent: (
            <>
              비밀번호를 저장하도록 약속된 서버 메모리 공간은 딱 <strong>10글자</strong>였습니다.<br />
              서버가 입력값의 길이를 검사하지 않는 취약점이 있어서, 10글자를 넘친 데이터가 바로 뒤에 나란히 있던 <strong>관리자 승인 권한(Admin Flag) 변수를 덮어써버린 것</strong>입니다.<br />
              이것이 바로 보안 분야의 가장 고전적이면서도 치명적인 취약점인 <strong>'버퍼 오버플로우(Buffer Overflow)'</strong>입니다.
            </>
          ),
          cards: [
            {
              label: 'DATABASE ACCESS',
              value: '기밀 DB 42개 열람 가능',
              status: 'STATUS: UNLOCKED',
              statusColor: 'text-emerald-400',
              icon: 'db'
            },
            {
              label: 'SECURITY BREACH',
              value: '인증 우회 침투 감지',
              status: 'SEV-1 CRITICAL',
              statusColor: 'text-red-400',
              icon: 'alert'
            },
            {
              label: 'PATCH STATUS',
              value: '길이 검증 로직 누락됨',
              status: 'REQUIRES strncpy',
              statusColor: 'text-amber-400',
              icon: 'patch'
            }
          ]
        });
        return;
      }

      // 케이스 3: 일반 로그인 실패 (Step 1 비밀번호 불일치 체험)
      playFailSound();
      setCompletedSteps((prev) => Array.from(new Set([...prev, 1])));
      setStatusMessage({
        type: 'error_mismatch',
        title: '❌ 로그인 실패 (비밀번호 불일치)',
        description: '입력하신 비밀번호가 올바르지 않습니다. 시스템 접근이 안전하게 거부되었습니다.'
      });

      // Step 1 전용 일반 실패 결과 창
      setResultModal({
        isOpen: true,
        step: 1,
        type: 'mismatch',
        title: '시스템 접근 거부 (Authentication Failed)',
        badge: 'ACCESS DENIED',
        badgeColor: 'bg-amber-950 text-amber-300 border-amber-500/40',
        explanationTitle: '왜 시스템이 열리지 않았을까요?',
        explanationContent: (
          <>
            일반적인 로그인 검증 시스템에서는 입력된 비밀번호와 실제 저장된 비밀번호를 엄격히 비교합니다.<br />
            입력한 비밀번호가 <strong>10자 이하의 짧은 문자열</strong>이었기 때문에 버퍼 한도를 넘지 않았고, 인접 메모리(Admin Flag) 역시 <strong>오염되지 않은 0(거부) 상태</strong>를 유지했습니다.<br />
            따라서 비밀번호를 알지 못하면 시스템에 침투할 수 없습니다.
          </>
        ),
        cards: [
          {
            label: 'AUTH VERIFICATION',
            value: '비밀번호 불일치 판정',
            status: 'VERIFY: FAILED',
            statusColor: 'text-amber-400',
            icon: 'alert'
          },
          {
            label: 'BUFFER STATUS',
            value: '메모리 한도 내 정상 입력',
            status: `USAGE: ${password.length} / 10 BYTES`,
            statusColor: 'text-slate-300',
            icon: 'check'
          },
          {
            label: 'ADMIN FLAG STATE',
            value: '권한 변조 발생하지 않음',
            status: 'VALUE: 0 (ACCESS BLOCKED)',
            statusColor: 'text-slate-400',
            icon: 'patch'
          }
        ]
      });
    }, 4000);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    playKeySound();
    if (e.target.value.length <= 16) {
      setPassword(e.target.value);
    }
  };

  const handleResetAll = () => {
    if (processTimerRef.current) clearTimeout(processTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setIsProcessing(false);
    setPassword('');
    setResultModal(null);
    setCurrentStep(1);
    setCompletedSteps([]);
    setSecurityPatch(false);
    setStatusMessage({
      type: 'idle',
      title: '1단계: 일반 로그인 실패 체험',
      description: '짧은 비밀번호(예: 1234)를 입력하고 [로그인]을 눌러 정상 시스템의 차단 동작을 확인해보세요.'
    });
    playKeySound();
    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    }
  };

  // 진행률 계산 (0 ~ 100%)
  const progressPercent = Math.round((completedSteps.length / 3) * 100);

  return (
    <div className={`min-h-screen text-slate-100 flex flex-col justify-between selection:bg-indigo-600 selection:text-white ${shake ? 'animate-shake' : ''}`}>

      {/* 1. 상단 글로벌 테크 내비게이션 바 */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-4 sm:px-8 py-3.5 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

          {/* 로고 및 서비스 타이틀 */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Server className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[11px] font-mono font-bold tracking-wider text-indigo-400">
                  CODEON SECURITY LAB
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-1.5 py-0.5 rounded border border-slate-700">
                  INTERACTIVE BOOTH
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
                통합 관리자 콘솔 포털
              </h1>
            </div>
          </div>

          {/* 우측 유틸리티 컨트롤 */}
          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>SERVER: ONLINE</span>
            </div>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
              title={soundEnabled ? "효과음 끄기" : "효과음 켜기"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors hidden sm:block"
              title="전체화면 전환"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleResetAll}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition-colors"
              title="처음부터 다시하기"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">전체 초기화</span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. 상단 1, 2, 3 단계 프로그레스 바 (Stepper Bar) */}
      <section className="bg-slate-900/80 border-b border-slate-800 px-4 sm:px-8 py-3.5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                메모리 보안 3단계 인터랙티브 실습
              </span>
              <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                진행도: {progressPercent}% ({completedSteps.length}/3 완료)
              </span>
            </div>
            <div className="text-xs text-slate-400">
              * 상단의 1, 2, 3 번호를 클릭하여 원하는 단계를 자유롭게 체험할 수 있습니다.
            </div>
          </div>

          {/* 3단계 스텝 버튼 & 게이지 바 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 relative">
            
            {/* Step 1 버튼 */}
            <button
              type="button"
              onClick={() => switchStep(1)}
              disabled={isProcessing}
              className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex items-center justify-between ${
                currentStep === 1
                  ? 'bg-indigo-950/70 border-indigo-500 ring-2 ring-indigo-500/30 shadow-lg shadow-indigo-600/20'
                  : completedSteps.includes(1)
                  ? 'bg-slate-900/90 border-emerald-500/50 hover:border-emerald-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl font-mono font-black text-sm flex items-center justify-center shrink-0 ${
                  completedSteps.includes(1)
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                    : currentStep === 1
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {completedSteps.includes(1) ? <CheckCircle2 className="w-5 h-5 text-slate-950" /> : '1'}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>1단계. 일반 로그인 시도</span>
                    {completedSteps.includes(1) && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-500/40">
                        체험완료
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    비밀번호 불일치 및 접근 차단 동작
                  </div>
                </div>
              </div>
              <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${currentStep === 1 ? 'text-indigo-400 translate-x-0.5' : 'text-slate-600'}`} />
            </button>

            {/* Step 2 버튼 */}
            <button
              type="button"
              onClick={() => switchStep(2)}
              disabled={isProcessing}
              className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex items-center justify-between ${
                currentStep === 2
                  ? 'bg-red-950/60 border-red-500 ring-2 ring-red-500/30 shadow-lg shadow-red-600/20'
                  : completedSteps.includes(2)
                  ? 'bg-slate-900/90 border-emerald-500/50 hover:border-emerald-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl font-mono font-black text-sm flex items-center justify-center shrink-0 ${
                  completedSteps.includes(2)
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                    : currentStep === 2
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30 animate-pulse'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {completedSteps.includes(2) ? <CheckCircle2 className="w-5 h-5 text-slate-950" /> : '2'}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>2단계. 버퍼 오버플로우 침투</span>
                    {completedSteps.includes(2) && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-500/40">
                        탈취성공
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    10자 초과 데이터로 관리자 권한 덮어쓰기
                  </div>
                </div>
              </div>
              <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${currentStep === 2 ? 'text-red-400 translate-x-0.5' : 'text-slate-600'}`} />
            </button>

            {/* Step 3 버튼 */}
            <button
              type="button"
              onClick={() => switchStep(3)}
              disabled={isProcessing}
              className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex items-center justify-between ${
                currentStep === 3
                  ? 'bg-cyan-950/60 border-cyan-500 ring-2 ring-cyan-500/30 shadow-lg shadow-cyan-600/20'
                  : completedSteps.includes(3)
                  ? 'bg-slate-900/90 border-emerald-500/50 hover:border-emerald-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl font-mono font-black text-sm flex items-center justify-center shrink-0 ${
                  completedSteps.includes(3)
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                    : currentStep === 3
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {completedSteps.includes(3) ? <CheckCircle2 className="w-5 h-5 text-slate-950" /> : '3'}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>3단계. 보안 패치 방어 확인</span>
                    {completedSteps.includes(3) && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-500/40">
                        방어성공
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    길이 검증 로직으로 메모리 변조 원천 차단
                  </div>
                </div>
              </div>
              <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${currentStep === 3 ? 'text-cyan-400 translate-x-0.5' : 'text-slate-600'}`} />
            </button>

          </div>

        </div>
      </section>

      {/* 3. 메인 인터랙티브 작업 영역 */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex-1 flex flex-col justify-center relative">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start my-auto">

          {/* [좌측 / 7칸] 로그인 콘솔 카드 */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* 현재 미션 알림 바 */}
            <div className="mb-6 p-4 rounded-2xl border bg-slate-950/80 border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                  currentStep === 1
                    ? 'bg-indigo-600 text-white'
                    : currentStep === 2
                    ? 'bg-red-600 text-white'
                    : 'bg-cyan-600 text-white'
                }`}>
                  #{currentStep}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {currentStep === 1 && "미션 1: 짧은 비밀번호를 입력하고 실패 결과 확인하기"}
                    {currentStep === 2 && "미션 2: 10자 넘게 길게 입력하여 관리자 권한 강제 탈취하기!"}
                    {currentStep === 3 && "미션 3: 보안 패치가 적용된 상태에서 오버플로우 차단 확인하기"}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {currentStep === 1 && "비밀번호는 틀리고 버퍼 한도를 넘지 않아 권한이 거부됩니다."}
                    {currentStep === 2 && "비밀번호를 몰라도 초과 데이터가 권한 플래그를 덮어씁니다."}
                    {currentStep === 3 && "입력 길이 검증 필터가 메모리 침범을 사전에 막아냅니다."}
                  </div>
                </div>
              </div>
            </div>

            {/* 실제 로그인 폼 */}
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              
              {/* 1. 아이디 입력 (admin 고정 / 수정 불가) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    관리자 아이디 (Administrator ID)
                  </label>
                  <span className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                    계정 고정됨
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value="admin"
                    readOnly
                    tabIndex={-1}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-3.5 text-sm sm:text-base font-mono font-bold text-slate-300 outline-none cursor-not-allowed select-none"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs text-slate-400">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span className="hidden sm:inline font-mono">admin</span>
                  </div>
                </div>
              </div>

              {/* 2. 비밀번호 입력 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    비밀번호 (Password)
                  </label>
                  <div className="text-xs font-mono text-slate-400">
                    서버 할당 버퍼: <strong className="text-indigo-400">10자리</strong>
                  </div>
                </div>

                <div className="relative">
                  <input
                    ref={passwordInputRef}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={handlePasswordChange}
                    disabled={isProcessing}
                    placeholder="비밀번호를 입력하거나 아래 예시 버튼을 누르세요..."
                    autoFocus
                    className={`w-full bg-slate-950 border-2 rounded-xl px-4 py-3.5 text-base sm:text-lg font-mono tracking-wider outline-none transition-all ${
                      password.length > BUFFER_LIMIT
                        ? (!securityPatch
                            ? 'border-red-500 focus:border-red-400 text-red-300 ring-2 ring-red-500/20'
                            : 'border-cyan-500 focus:border-cyan-400 text-cyan-200 ring-2 ring-cyan-500/20')
                        : 'border-slate-700 focus:border-indigo-500 text-white focus:ring-2 focus:ring-indigo-500/20'
                    }`}
                  />

                  {/* 우측 아이콘 및 실시간 글자 수 카운터 */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      title={showPassword ? "비밀번호 가리기" : "비밀번호 보기"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>

                    <div className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${
                      password.length > BUFFER_LIMIT
                        ? (!securityPatch ? 'bg-red-950/80 text-red-400 border-red-500/50 animate-pulse' : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50')
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}>
                      {password.length} / 10
                    </div>
                  </div>
                </div>

                {/* 퀵 프리셋 버튼 (부스 관람객 편의용) */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-slate-500 font-semibold">💡 퀵 입력:</span>
                  
                  {currentStep === 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPassword('1234');
                        playKeySound();
                      }}
                      className="text-xs bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-indigo-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
                    >
                      틀린 암호: <code className="font-mono font-bold text-white">1234</code> (4자)
                    </button>
                  )}

                  {currentStep === 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPassword('HACKER_ATTACK_99');
                        playKeySound();
                      }}
                      className="text-xs bg-red-950/60 hover:bg-red-900/80 text-red-300 px-2.5 py-1 rounded-lg border border-red-500/50 transition-colors animate-pulse"
                    >
                      ⚡ 침투 페이로드: <code className="font-mono font-bold text-white">HACKER_ATTACK_99</code> (16자)
                    </button>
                  )}

                  {currentStep === 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPassword('HACKER_ATTACK_99');
                        playKeySound();
                      }}
                      className="text-xs bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 px-2.5 py-1 rounded-lg border border-cyan-500/50 transition-colors"
                    >
                      🛡️ 침투 페이로드: <code className="font-mono font-bold text-white">HACKER_ATTACK_99</code> (16자)
                    </button>
                  )}

                  {password && (
                    <button
                      type="button"
                      onClick={() => {
                        setPassword('');
                        playKeySound();
                        if (passwordInputRef.current) passwordInputRef.current.focus();
                      }}
                      className="text-slate-400 hover:text-white text-xs underline ml-auto"
                    >
                      지우기
                    </button>
                  )}
                </div>

                {/* 길이 상태 힌트 문구 */}
                <div className="flex items-center justify-between text-xs mt-2 px-1">
                  {password.length > BUFFER_LIMIT ? (
                    !securityPatch ? (
                      <span className="text-red-400 font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>10자 초과! 메모리 버퍼 한도를 넘어 권한 영역 침범 중</span>
                      </span>
                    ) : (
                      <span className="text-cyan-300 font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>보안 패치 작동 중: 10자 초과 데이터 차단 대기</span>
                      </span>
                    )
                  ) : (
                    <span className="text-slate-500 text-[11px]">
                      * 버퍼 메모리는 최대 10자까지만 안전하게 수용 가능합니다.
                    </span>
                  )}
                </div>
              </div>

              {/* 3. 로그인 버튼 (4초 지연 프로그레스 포함) */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`w-full py-4 text-white font-black text-base sm:text-lg rounded-xl shadow-xl flex items-center justify-center gap-2.5 transition-all transform active:scale-[0.99] relative overflow-hidden ${
                    isProcessing
                      ? 'bg-slate-800 text-slate-300 cursor-wait'
                      : currentStep === 2
                      ? 'bg-gradient-to-r from-red-600 via-rose-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 shadow-red-600/30'
                      : currentStep === 3
                      ? 'bg-gradient-to-r from-cyan-600 via-teal-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-600/30'
                      : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-600/30'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span className="font-mono">
                        인증 분석 및 메모리 상태 검증 중... ({countdown}초 뒤 결과 표시)
                      </span>
                      {/* 3초 프로그레스 게이지 */}
                      <div
                        className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-indigo-400 via-red-400 to-emerald-400 transition-all duration-1000 ease-linear"
                        style={{ width: `${((3 - countdown) / 3) * 100}%` }}
                      ></div>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" />
                      <span>
                        {currentStep === 1 && "로그인 시도 (Sign In)"}
                        {currentStep === 2 && "오버플로우 침투 공격 실행 (Exploit)"}
                        {currentStep === 3 && "보안 패치 환경에서 로그인 시도"}
                      </span>
                    </>
                  )}
                </button>
              </div>

            </form>

            {/* 하단 상태 메시지 카드 */}
            <div className={`mt-6 p-4 rounded-2xl border transition-all ${
              statusMessage.type === 'success_overflow'
                ? 'bg-red-950/70 border-red-500 text-red-200 shadow-lg shadow-red-500/20'
                : statusMessage.type === 'success_normal'
                ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                : statusMessage.type === 'blocked'
                ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200'
                : statusMessage.type === 'error_mismatch'
                ? 'bg-amber-950/60 border-amber-500/60 text-amber-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {statusMessage.type === 'success_overflow' && <Unlock className="w-5 h-5 text-red-400 animate-bounce" />}
                  {statusMessage.type === 'success_normal' && <UserCheck className="w-5 h-5 text-emerald-400" />}
                  {statusMessage.type === 'blocked' && <ShieldAlert className="w-5 h-5 text-cyan-400" />}
                  {statusMessage.type === 'error_mismatch' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
                  {statusMessage.type === 'idle' && <Info className="w-5 h-5 text-slate-500" />}
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{statusMessage.title}</span>
                    {isProcessing && (
                      <span className="flex items-center gap-1 text-xs font-mono font-normal text-amber-300">
                        <Clock className="w-3.5 h-3.5 animate-spin" />
                        3초 대기 중...
                      </span>
                    )}
                  </div>
                  <div className="text-xs leading-relaxed mt-0.5 opacity-90">
                    {statusMessage.description}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* [우측 / 5칸] 실시간 서버 내부 모니터 (Live Auth Inspector) */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* 1. 서버 보안 패치 토글 카드 */}
            <div className={`border rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-sm transition-all ${
              securityPatch ? 'bg-cyan-950/40 border-cyan-500/40' : 'bg-slate-900/90 border-slate-800'
            }`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Shield className={`w-4 h-4 ${securityPatch ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span className="text-xs font-mono font-bold tracking-wider text-slate-300">
                      SECURITY DEFENSE
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5">
                    서버 입력 길이 검증 패치
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {securityPatch
                      ? "10자 초과 입력을 사전에 잘라내어 차단합니다 (방어 활성화)."
                      : "길이 검사 없음 (버퍼 오버플로우에 취약한 상태)"}
                  </p>
                </div>

                {/* 모던 슬라이드 토글 버튼 */}
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    setSecurityPatch(!securityPatch);
                    playKeySound();
                  }}
                  className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    securityPatch ? 'bg-cyan-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      securityPatch ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 2. 서버 메모리 실시간 텔레메트리 뷰 */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-sm space-y-5">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white">서버 내부 메모리 모니터</h3>
                </div>
                <span className="text-[11px] font-mono text-slate-500">LIVE TELEMETRY</span>
              </div>

              {/* A. 10칸 비밀번호 버퍼 슬롯 */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-300">
                    비밀번호 버퍼 공간 (10자 한도)
                  </span>
                  <span className="font-mono text-slate-500">
                    {password.length > BUFFER_LIMIT ? 10 : password.length} / 10 자
                  </span>
                </div>

                {/* 10개 슬롯 그리드 */}
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {passwordSlots.map((slot) => (
                    <div
                      key={`slot-${slot.index}`}
                      className={`h-11 rounded-lg border flex flex-col items-center justify-center font-mono text-xs font-bold transition-all ${
                        slot.filled
                          ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 shadow-inner'
                          : 'bg-slate-950 border-slate-800 text-slate-700'
                      }`}
                    >
                      <span>{slot.filled ? (showPassword ? slot.char : '●') : '-'}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* B. 관리자 승인 권한 플래그 (Admin Privilege Flag) */}
              <div className={`p-4 rounded-2xl border transition-all ${
                isPrivilegeOverwritten
                  ? 'bg-red-950/70 border-red-500 shadow-lg shadow-red-500/20'
                  : 'bg-slate-950 border-slate-800'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">
                      인접 메모리: 관리자 권한 플래그
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      Admin Privilege State
                    </div>
                  </div>

                  <div className={`px-3 py-1.5 rounded-xl font-mono text-xs font-black flex items-center gap-1.5 border ${
                    isPrivilegeOverwritten
                      ? 'bg-red-600 text-white border-red-400 animate-pulse'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {isPrivilegeOverwritten ? (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>1 (승인됨)</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>0 (접근 거부)</span>
                      </>
                    )}
                  </div>
                </div>

                {/* 초과 입력된 오버플로우 글자 표시 */}
                {isPrivilegeOverwritten && (
                  <div className="mt-3 pt-3 border-t border-red-800/50">
                    <div className="text-xs text-red-300 flex items-center justify-between">
                      <span>침범된 초과 데이터:</span>
                      <span className="font-mono font-bold bg-red-900/60 px-2 py-0.5 rounded text-white">
                        "{overflowChars.join('')}"
                      </span>
                    </div>
                    <p className="text-[11px] text-red-400 mt-1">
                      👉 10자를 넘친 데이터가 바로 뒤 권한 플래그(0)를 덮어써서 <strong>관리자 권한이 강제 개방</strong>되었습니다!
                    </p>
                  </div>
                )}
              </div>

            </div>

            {/* 3. 현재 단계 안내 팁 */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 text-xs text-slate-300 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5 text-sm">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>체험 가이드 및 관찰 포인트</span>
              </div>
              
              <div className="space-y-2 text-slate-400 leading-relaxed">
                {currentStep === 1 && (
                  <p>
                    <strong className="text-indigo-300">1단계 관찰 포인트:</strong> 비밀번호가 틀렸을 때 정상 서버는 접근을 차단합니다. 비밀번호가 10자 이내이므로 권한 플래그는 <strong>0 (접근 거부)</strong>을 안전하게 유지합니다.
                  </p>
                )}
                {currentStep === 2 && (
                  <p>
                    <strong className="text-red-400">2단계 관찰 포인트:</strong> 서버가 길이를 검사하지 않는 취약점이 있다면, 10자를 초과한 글자가 인접한 메모리 영역을 침범하여 <strong>Admin Flag를 1로 변조</strong>시킵니다.
                  </p>
                )}
                {currentStep === 3 && (
                  <p>
                    <strong className="text-cyan-300">3단계 관찰 포인트:</strong> 보안 패치를 켜면 서버가 10자 초과 데이터를 사전에 감지하여 차단합니다. 메모리가 오염되지 않아 해킹이 불가능해집니다.
                  </p>
                )}
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* 4. 로그인 4초 뒤 뜨는 각 상황별 맞춤 결과 모달 (첨부 이미지의 완벽한 재현 및 3가지 차별화) */}
      {resultModal && resultModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
          
          <div className={`border-2 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-7 max-w-4xl w-full my-auto animate-in zoom-in-95 duration-200 relative ${
            resultModal.type === 'overflow'
              ? 'bg-slate-900/95 border-emerald-500/60 shadow-emerald-500/10'
              : resultModal.type === 'blocked'
              ? 'bg-slate-900/95 border-cyan-500/60 shadow-cyan-500/10'
              : 'bg-slate-900/95 border-amber-500/50 shadow-amber-500/10'
          }`}>
            
            {/* 모달 상단 헤더 */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg shrink-0 ${
                  resultModal.type === 'overflow'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                    : resultModal.type === 'blocked'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-400'
                    : 'bg-amber-500/20 border-amber-400 text-amber-400'
                }`}>
                  {resultModal.type === 'overflow' && <Unlock className="w-8 h-8" />}
                  {resultModal.type === 'blocked' && <ShieldCheck className="w-8 h-8" />}
                  {resultModal.type === 'mismatch' && <Lock className="w-8 h-8" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${resultModal.badgeColor}`}>
                      {resultModal.badge}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">USER: admin</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                    {resultModal.title}
                  </h2>
                </div>
              </div>

              {/* 우측 닫기 / 처음으로 버튼 */}
              <button
                onClick={() => setResultModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs sm:text-sm border border-slate-700 flex items-center justify-center gap-2 transition-colors shrink-0 shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>닫기 (화면으로 복귀)</span>
              </button>
            </div>

            {/* 핵심 해설 카드 */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <h3 className={`text-sm font-bold flex items-center gap-2 ${
                resultModal.type === 'overflow'
                  ? 'text-emerald-400'
                  : resultModal.type === 'blocked'
                  ? 'text-cyan-400'
                  : 'text-amber-400'
              }`}>
                <KeyRound className="w-4 h-4" />
                <span>{resultModal.explanationTitle}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {resultModal.explanationContent}
              </p>
            </div>

            {/* 가상의 관리자 기밀 데이터 뷰 (시연용 3열 카드) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {resultModal.cards.map((card, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-mono text-slate-500 mb-1 flex items-center gap-1.5">
                    {card.icon === 'db' && <Database className="w-3.5 h-3.5 text-indigo-400" />}
                    {card.icon === 'alert' && <ShieldAlert className="w-3.5 h-3.5 text-red-400" />}
                    {card.icon === 'patch' && <Activity className="w-3.5 h-3.5 text-amber-400" />}
                    {card.icon === 'check' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>{card.label}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-200">{card.value}</div>
                  <div className={`text-[11px] mt-1 font-mono ${card.statusColor}`}>{card.status}</div>
                </div>
              ))}
            </div>

            {/* 모달 하단 내비게이션 액션 버튼 */}
            <div className="text-center pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              {resultModal.step === 1 && (
                <button
                  onClick={() => {
                    setResultModal(null);
                    switchStep(2);
                  }}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white font-bold rounded-xl text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-all"
                >
                  <span>2단계: 오버플로우 취약점 공격하러 가기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {resultModal.step === 2 && (
                <button
                  onClick={() => {
                    setResultModal(null);
                    switchStep(3);
                  }}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold rounded-xl text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 transition-all"
                >
                  <span>3단계: 보안 패치로 방어하러 가기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {resultModal.step === 3 && (
                <button
                  onClick={handleResetAll}
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black rounded-xl text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>축하합니다! 3단계 실습 완료 (처음부터 다시하기)</span>
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => setResultModal(null)}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-sm transition-colors"
              >
                창 닫기
              </button>
            </div>

            <div className="text-center text-xs text-slate-500">
              * 60초 동안 조작이 없으면 자동으로 대기 상태로 복귀합니다.
            </div>

          </div>

        </div>
      )}

      {/* 푸터는 사용자의 요청에 따라 통째로 제거됨 */}

    </div>
  );
}