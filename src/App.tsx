import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  ShieldCheck,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  LogIn,
  AlertTriangle,
  Server,
  Terminal,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  Sparkles,
  Play,
  Presentation,
  Gamepad2,
  Home
} from 'lucide-react';
import confetti from 'canvas-confetti';

type AppMode = 'home' | 'demo' | 'practice';
type DemoScene = 1 | 2 | 3;
type StepId = 1 | 2 | 3;

interface ResultModalData {
  isOpen: boolean;
  step: StepId;
  type: 'mismatch' | 'overflow' | 'blocked';
  title: string;
  summary: string;
}

const DEMO_SCENES: Record<
  DemoScene,
  {
    title: string;
    badge: string;
    payload: string;
    patch: boolean;
    oneLiner: string;
  }
> = {
  1: {
    title: '장면 1. 정상 입력 (4자)',
    badge: '안전',
    payload: '1234',
    patch: false,
    oneLiner: '10칸 중 4칸만 사용해서 옆 스위치가 안전합니다.'
  },
  2: {
    title: '장면 2. 오버플로우 (16자)',
    badge: '해킹 성공',
    payload: 'HACKER_ATTACK_99',
    patch: false,
    oneLiner: '10칸을 넘친 글자가 옆 관리자 스위치를 덮어써서 열립니다!'
  },
  3: {
    title: '장면 3. 보안 패치 (16자)',
    badge: '방어 성공',
    payload: 'HACKER_ATTACK_99',
    patch: true,
    oneLiner: '10자 초과 입력을 입구에서 막아 스위치가 안전합니다.'
  }
};

export default function App() {
  const [appMode, setAppMode] = useState<AppMode>('home');

  // 시연 모드 (장면 1부터 시작)
  const [demoScene, setDemoScene] = useState<DemoScene>(1);
  const [demoTypedText, setDemoTypedText] = useState<string>('');
  const demoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoPlayRef = useRef<boolean>(false);

  // 직접 체험 모드
  const [currentStep, setCurrentStep] = useState<StepId>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [password, setPassword] = useState<string>('');
  const [securityPatch, setSecurityPatch] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [inputError, setInputError] = useState<string>('');

  // 3초 처리 상태
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);

  // 간략 결과 모달
  const [resultModal, setResultModal] = useState<ResultModalData | null>(null);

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

  // 시연 애니메이션 실행 (autoAdvance=true면 1 -> 2 -> 3 자동 연속 재생)
  const playDemoScene = (scene: DemoScene, autoAdvance = false) => {
    if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    autoPlayRef.current = autoAdvance;
    setDemoScene(scene);
    setDemoTypedText('');

    const target = DEMO_SCENES[scene].payload;
    let idx = 0;

    demoTimerRef.current = setInterval(() => {
      idx += 1;
      setDemoTypedText(target.slice(0, idx));
      playKeySound();

      if (idx === 11 && !DEMO_SCENES[scene].patch) {
        playHackingAlarm();
      }

      if (idx >= target.length) {
        if (demoTimerRef.current) clearInterval(demoTimerRef.current);
        if (autoPlayRef.current && scene < 3) {
          autoAdvanceTimerRef.current = setTimeout(() => {
            if (autoPlayRef.current) {
              playDemoScene((scene + 1) as DemoScene, true);
            }
          }, scene === 2 ? 800 : 600);
        } else {
          autoPlayRef.current = false;
        }
      }
    }, 75);
  };

  useEffect(() => {
    if (appMode === 'demo') {
      playDemoScene(1, true);
    } else {
      autoPlayRef.current = false;
      if (demoTimerRef.current) clearInterval(demoTimerRef.current);
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    }
    return () => {
      autoPlayRef.current = false;
      if (demoTimerRef.current) clearInterval(demoTimerRef.current);
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appMode]);

  // 2분(120초) 무조작 시 자동으로 메인 시작 화면('home')으로 복귀
  useEffect(() => {
    if (appMode === 'home') {
      setIdleSeconds(0);
      return;
    }

    const timer = setInterval(() => {
      setIdleSeconds((prev) => {
        if (prev >= 120) {
          goToHome();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    const resetIdle = () => setIdleSeconds(0);
    window.addEventListener('click', resetIdle);
    window.addEventListener('keydown', resetIdle);
    window.addEventListener('mousemove', resetIdle);
    window.addEventListener('touchstart', resetIdle);

    return () => {
      clearInterval(timer);
      window.removeEventListener('click', resetIdle);
      window.removeEventListener('keydown', resetIdle);
      window.removeEventListener('mousemove', resetIdle);
      window.removeEventListener('touchstart', resetIdle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appMode]);

  const switchStep = (step: StepId) => {
    if (isProcessing) return;
    setCurrentStep(step);
    setPassword('');
    setInputError('');
    setResultModal(null);
    setSecurityPatch(step === 3);

    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  const BUFFER_LIMIT = 10;
  const AUTH_FLAG_LIMIT = 4;

  const activeText = appMode === 'demo' ? demoTypedText : password;
  const activePatch = appMode === 'demo' ? DEMO_SCENES[demoScene].patch : securityPatch;

  const passwordSlots: { char: string; filled: boolean; index: number }[] = [];
  for (let i = 0; i < BUFFER_LIMIT; i++) {
    passwordSlots.push({
      char: i < activeText.length ? activeText[i] : '',
      filled: i < activeText.length,
      index: i
    });
  }

  const overflowChars: string[] = [];
  if (!activePatch && activeText.length > BUFFER_LIMIT) {
    for (let i = BUFFER_LIMIT; i < activeText.length && i < BUFFER_LIMIT + AUTH_FLAG_LIMIT; i++) {
      overflowChars.push(activeText[i]);
    }
  }

  const rawOverflowText = activeText.length > BUFFER_LIMIT ? activeText.slice(BUFFER_LIMIT) : '';
  const isPrivilegeOverwritten = !activePatch && activeText.length > BUFFER_LIMIT;

  const handleLoginSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isProcessing) return;

    if (!password) {
      setInputError('비밀번호를 입력하거나 예시 버튼을 눌러주세요.');
      playFailSound();
      return;
    }
    setInputError('');
    setIsProcessing(true);
    setCountdown(3);

    if (!securityPatch && password.length > BUFFER_LIMIT) {
      setShake(true);
      playHackingAlarm();
      setTimeout(() => setShake(false), 600);
    } else if (securityPatch && password.length > BUFFER_LIMIT) {
      playBlockSound();
    } else {
      playKeySound();
    }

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

    if (processTimerRef.current) clearTimeout(processTimerRef.current);
    processTimerRef.current = setTimeout(() => {
      setIsProcessing(false);
      setCountdown(0);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

      if (securityPatch && password.length > BUFFER_LIMIT) {
        playBlockSound();
        setCompletedSteps((prev) => Array.from(new Set([...prev, 3])));
        setResultModal({
          isOpen: true,
          step: 3,
          type: 'blocked',
          title: '방어 성공! 해킹이 차단되었습니다',
          summary: '보안 패치가 10자 초과 입력을 입구에서 막아 관리자 스위치가 0(잠김)을 유지했습니다.'
        });
        return;
      }

      if (!securityPatch && password.length > BUFFER_LIMIT) {
        playSuccessSound();
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6']
        });
        setCompletedSteps((prev) => Array.from(new Set([...prev, 2])));
        setResultModal({
          isOpen: true,
          step: 2,
          type: 'overflow',
          title: '해킹 성공! 관리자 문이 열렸습니다',
          summary: `10칸을 넘친 글자("${password.slice(BUFFER_LIMIT)}")가 옆 관리자 스위치를 덮어써서 비밀번호 없이 통과했습니다.`
        });
        return;
      }

      playFailSound();
      setCompletedSteps((prev) => Array.from(new Set([...prev, 1])));
      setResultModal({
        isOpen: true,
        step: 1,
        type: 'mismatch',
        title: '로그인 실패 (정상 차단)',
        summary: `${password.length}글자라 10칸 안에 들어가서 옆 스위치가 안전하게 0(잠김)을 유지했습니다.`
      });
    }, 3000);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    playKeySound();
    setInputError('');
    if (e.target.value.length <= 16) {
      setPassword(e.target.value);
    }
  };

  const handleResetAll = () => {
    if (processTimerRef.current) clearTimeout(processTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setIsProcessing(false);
    setPassword('');
    setInputError('');
    setResultModal(null);
    setCurrentStep(1);
    setCompletedSteps([]);
    setSecurityPatch(false);
    playKeySound();
    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  const startPracticeFromDemo = () => {
    setAppMode('practice');
    switchStep(1);
  };

  const goToHome = () => {
    if (processTimerRef.current) clearTimeout(processTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    autoPlayRef.current = false;
    setIsProcessing(false);
    setPassword('');
    setInputError('');
    setResultModal(null);
    setCurrentStep(1);
    setCompletedSteps([]);
    setSecurityPatch(false);
    setDemoScene(1);
    setIdleSeconds(0);
    setAppMode('home');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className={`min-h-screen text-slate-100 flex flex-col justify-between selection:bg-indigo-600 selection:text-white ${shake ? 'animate-shake' : ''}`}>

      {/* 1. 상단 네비게이션 바 */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-4 sm:px-6 py-2.5 sticky top-0 z-40 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shrink-0">
              <Server className="w-4 h-4" />
            </div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
              버퍼 오버플로우 체험
            </h1>
          </div>

          {appMode !== 'home' && (
            <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setDemoScene(1);
                  setAppMode('demo');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all ${
                  appMode === 'demo'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Presentation className="w-4 h-4" />
                <span>1. 원리 보기</span>
              </button>
              <button
                type="button"
                onClick={() => setAppMode('practice')}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all ${
                  appMode === 'practice'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
                <span>2. 직접 해보기</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {appMode !== 'home' && (
              <button
                type="button"
                onClick={goToHome}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">메인</span>
              </button>
            )}

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
              title={soundEnabled ? '소리 끄기' : '소리 켜기'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors hidden sm:block"
              title="전체화면"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {appMode === 'practice' && (
              <button
                onClick={handleResetAll}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="초기화"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>
      </header>

      {/* ===================================================================== */}
      {/* MODE 0: 메인 시작 화면                                                 */}
      {/* ===================================================================== */}
      {appMode === 'home' && (
        <main className="max-w-3xl mx-auto w-full px-4 py-8 flex-1 flex flex-col items-center justify-center">
          <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl text-center space-y-8 relative overflow-hidden">
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

            <div className="space-y-4 relative">
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                비밀번호를 몰라도<br />로그인이 뚫린다?!
              </h2>
              <p className="text-base sm:text-lg text-slate-300 max-w-lg mx-auto">
                10칸짜리 비밀번호 상자가 넘치면<br className="sm:hidden" /> 바로 옆 <strong className="text-red-300">관리자 스위치</strong>가 켜집니다.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto text-sm font-bold relative">
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-indigo-300">
                1. 원리 보기
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-red-300">
                2. 직접 해킹
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-cyan-300">
                3. 보안 패치
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative">
              <button
                type="button"
                onClick={() => {
                  setDemoScene(1);
                  setAppMode('demo');
                  playKeySound();
                }}
                className="w-full sm:w-auto px-12 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/30 transition-all"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>시작하기</span>
              </button>

              <button
                type="button"
                onClick={startPracticeFromDemo}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base border border-slate-700 transition-colors"
              >
                바로 해보기
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ===================================================================== */}
      {/* MODE A: 원리 보기 (장면 1 -> 2 -> 3 차례대로 시연)                     */}
      {/* ===================================================================== */}
      {appMode === 'demo' && (
        <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-5 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* [좌측 6칸] 핵심 원인 + 장면 1,2,3 */}
            <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">

              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  왜 오버플로우가 일어날까요?
                </h2>
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 space-y-1">
                  <div>① <strong className="text-indigo-300">비밀번호(10칸)</strong> 바로 옆에 <strong className="text-amber-300">관리자 스위치</strong>가 붙어 있습니다.</div>
                  <div>② 길이 검사가 없으면 <strong className="text-red-300">넘친 글자가 스위치를 켜버립니다.</strong></div>
                </div>
              </div>

              {/* 3개 시연 장면 */}
              <div className="space-y-2">
                {([1, 2, 3] as DemoScene[]).map((sceneId) => {
                  const s = DEMO_SCENES[sceneId];
                  const isActive = demoScene === sceneId;
                  return (
                    <button
                      key={sceneId}
                      type="button"
                      onClick={() => playDemoScene(sceneId, false)}
                      className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                        isActive
                          ? sceneId === 2
                            ? 'bg-red-950/60 border-red-400'
                            : sceneId === 3
                            ? 'bg-cyan-950/60 border-cyan-400'
                            : 'bg-indigo-950/70 border-indigo-400'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? sceneId === 2
                              ? 'bg-red-600 text-white'
                              : sceneId === 3
                              ? 'bg-cyan-600 text-white'
                              : 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </div>
                        <span className="text-sm sm:text-base font-extrabold text-white">
                          {s.title}
                        </span>
                      </div>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        sceneId === 2
                          ? 'bg-red-500/20 text-red-300'
                          : sceneId === 3
                          ? 'bg-cyan-500/20 text-cyan-300'
                          : 'bg-indigo-500/20 text-indigo-300'
                      }`}>
                        {s.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 현재 장면 1줄 요약 */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm font-bold text-slate-100">
                👉 {DEMO_SCENES[demoScene].oneLiner}
              </div>

              {/* 다음 장면 / 직접 해보기 */}
              <div className="flex gap-2.5">
                {demoScene < 3 ? (
                  <button
                    type="button"
                    onClick={() => playDemoScene((demoScene + 1) as DemoScene, false)}
                    className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>장면 {demoScene + 1} 보기</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startPracticeFromDemo}
                    className="flex-1 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    <Gamepad2 className="w-5 h-5" />
                    <span>이제 직접 해보기</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}

                {demoScene < 3 && (
                  <button
                    type="button"
                    onClick={startPracticeFromDemo}
                    className="px-5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-colors"
                  >
                    직접 해보기
                  </button>
                )}
              </div>

            </div>

            {/* [우측 6칸] 라이브 메모리 & 2줄 코드 */}
            <div className="lg:col-span-6 space-y-4">

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-sm space-y-1.5">
                <div>
                  <span className="text-indigo-400">char</span>{' '}
                  <span className="text-white font-bold">password[10]</span> ={' '}
                  <span className="text-emerald-300 font-bold">"{activeText.slice(0, BUFFER_LIMIT)}"</span>
                </div>
                <div>
                  <span className="text-amber-400">int</span>{' '}
                  <span className="text-white font-bold">admin_flag</span> ={' '}
                  {isPrivilegeOverwritten ? (
                    <span className="text-red-400 font-black animate-pulse">
                      "{overflowChars.join('')}" (열림!)
                    </span>
                  ) : (
                    <span className="text-slate-300 font-bold">0 (잠김)</span>
                  )}
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-bold text-indigo-300">비밀번호 칸 (10칸)</span>
                  <span className="font-mono text-slate-400">{Math.min(activeText.length, 10)} / 10</span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
                  {passwordSlots.map((slot) => (
                    <div
                      key={`demo-slot-${slot.index}`}
                      className={`h-11 rounded-lg border-2 flex items-center justify-center font-mono text-base font-black transition-all ${
                        slot.filled
                          ? 'bg-indigo-600/35 border-indigo-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-600'
                      }`}
                    >
                      {slot.filled ? slot.char : '·'}
                    </div>
                  ))}
                </div>

                <div className={`px-3 py-2 rounded-xl border-2 flex items-center gap-2 text-xs sm:text-sm font-bold ${
                  activePatch
                    ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200'
                    : isPrivilegeOverwritten
                    ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse'
                    : 'bg-slate-950 border-dashed border-slate-700 text-slate-400'
                }`}>
                  {activePatch ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>🛡️ 방패 작동: 초과 글자 차단 ({rawOverflowText || '대기'})</span>
                    </>
                  ) : isPrivilegeOverwritten ? (
                    <>
                      <ArrowDown className="w-4 h-4 text-red-400 shrink-0 animate-bounce" />
                      <span>💥 10칸 초과! 아래 칸으로 넘침!</span>
                    </>
                  ) : (
                    <span>경계선 (10칸 넘으면 아래 칸 침범)</span>
                  )}
                </div>

                <div className={`p-3 rounded-2xl border-2 transition-all ${
                  isPrivilegeOverwritten ? 'bg-red-950/70 border-red-500' : 'bg-slate-950/70 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs sm:text-sm font-bold text-amber-300">관리자 스위치 (admin_flag)</span>
                    <span className={`px-2.5 py-0.5 rounded-lg font-mono text-xs font-black flex items-center gap-1 ${
                      isPrivilegeOverwritten ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {isPrivilegeOverwritten ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      <span>{isPrivilegeOverwritten ? '열림!' : '0 (잠김)'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {Array.from({ length: AUTH_FLAG_LIMIT }).map((_, idx) => {
                      const overChar = overflowChars[idx];
                      return (
                        <div
                          key={`demo-flag-${idx}`}
                          className={`h-11 rounded-lg border-2 flex items-center justify-center font-mono text-base font-black ${
                            overChar
                              ? 'bg-red-600/40 border-red-400 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}
                        >
                          {overChar || '0'}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>

          </div>
        </main>
      )}

      {/* ===================================================================== */}
      {/* MODE B: 직접 해보기 (깔끔한 3단계 실습)                                */}
      {/* ===================================================================== */}
      {appMode === 'practice' && (
        <>
          <section className="bg-slate-900/80 border-b border-slate-800 px-4 sm:px-6 py-2.5">
            <div className="max-w-6xl mx-auto grid grid-cols-3 gap-2.5">
              {([
                { id: 1 as StepId, label: '1. 일반 로그인' },
                { id: 2 as StepId, label: '2. 오버플로우 해킹' },
                { id: 3 as StepId, label: '3. 보안 패치 방어' }
              ]).map((s) => {
                const done = completedSteps.includes(s.id);
                const active = currentStep === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => switchStep(s.id)}
                    disabled={isProcessing}
                    className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                      active
                        ? s.id === 2
                          ? 'bg-red-950/70 border-red-400'
                          : s.id === 3
                          ? 'bg-cyan-950/70 border-cyan-400'
                          : 'bg-indigo-950/80 border-indigo-400'
                        : done
                        ? 'bg-slate-900 border-emerald-500/50'
                        : 'bg-slate-900/60 border-slate-800 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-emerald-500 text-slate-950'
                        : active
                        ? s.id === 2 ? 'bg-red-600 text-white' : s.id === 3 ? 'bg-cyan-600 text-white' : 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {done ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-5 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

              {/* [좌측 7칸] 심플 로그인 콘솔 */}
              <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">

                <div className="text-base sm:text-lg font-extrabold text-white">
                  {currentStep === 1 && '1단계: 짧은 비밀번호(1234)로 로그인해보세요.'}
                  {currentStep === 2 && '2단계: 10자 넘게 길게 입력해 해킹해보세요!'}
                  {currentStep === 3 && '3단계: 보안 패치가 켜졌습니다. 다시 16자를 넣어보세요.'}
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">아이디</label>
                    <input
                      type="text"
                      value="admin"
                      readOnly
                      tabIndex={-1}
                      className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-slate-400 outline-none cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-300">비밀번호 (최대 10칸)</label>
                      <span className={`text-xs font-mono font-bold ${
                        password.length > BUFFER_LIMIT
                          ? (securityPatch ? 'text-cyan-300' : 'text-red-400')
                          : 'text-slate-400'
                      }`}>
                        {password.length} / 10자
                      </span>
                    </div>

                    <input
                      ref={passwordInputRef}
                      type="text"
                      value={password}
                      onChange={handlePasswordChange}
                      disabled={isProcessing}
                      placeholder="직접 입력하거나 아래 버튼 클릭"
                      autoFocus
                      className={`w-full bg-slate-950 border-2 rounded-xl px-3.5 py-3 text-lg font-mono tracking-wider outline-none transition-all ${
                        password.length > BUFFER_LIMIT
                          ? (!securityPatch
                              ? 'border-red-500 text-red-300'
                              : 'border-cyan-500 text-cyan-200')
                          : 'border-slate-700 focus:border-indigo-500 text-white'
                      }`}
                    />

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {currentStep === 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPassword('1234');
                            setInputError('');
                            playKeySound();
                          }}
                          className={`text-sm bg-indigo-950/80 hover:bg-indigo-900 text-indigo-100 px-3.5 py-1.5 rounded-xl border border-indigo-500/60 font-bold ${
                            !password ? 'ring-2 ring-indigo-400/50 animate-pulse' : ''
                          }`}
                        >
                          예시: 1234 입력
                        </button>
                      )}

                      {currentStep === 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPassword('HACKER_ATTACK_99');
                            setInputError('');
                            playKeySound();
                          }}
                          className={`text-sm bg-red-950/80 hover:bg-red-900 text-red-100 px-3.5 py-1.5 rounded-xl border border-red-500/70 font-bold ${
                            !password ? 'ring-2 ring-red-400/60 animate-pulse' : ''
                          }`}
                        >
                          예시: HACKER_ATTACK_99 (16자) 입력
                        </button>
                      )}

                      {currentStep === 3 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPassword('HACKER_ATTACK_99');
                            setInputError('');
                            playKeySound();
                          }}
                          className={`text-sm bg-cyan-950/80 hover:bg-cyan-900 text-cyan-100 px-3.5 py-1.5 rounded-xl border border-cyan-500/70 font-bold ${
                            !password ? 'ring-2 ring-cyan-400/60 animate-pulse' : ''
                          }`}
                        >
                          예시: HACKER_ATTACK_99 (16자) 입력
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

                    {inputError && (
                      <p className="text-xs text-amber-400 font-bold mt-2">{inputError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className={`w-full py-3.5 text-white font-black text-base sm:text-lg rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all relative overflow-hidden ${
                      isProcessing
                        ? 'bg-slate-800 text-slate-200 cursor-wait'
                        : currentStep === 2
                        ? 'bg-red-600 hover:bg-red-500'
                        : currentStep === 3
                        ? 'bg-cyan-600 hover:bg-cyan-500'
                        : 'bg-indigo-600 hover:bg-indigo-500'
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span className="font-mono text-sm sm:text-base">확인 중... ({countdown}초)</span>
                        <div
                          className="absolute bottom-0 left-0 h-1 bg-white/60 transition-all duration-1000 ease-linear"
                          style={{ width: `${((3 - countdown) / 3) * 100}%` }}
                        ></div>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-5 h-5" />
                        <span>
                          {currentStep === 1 && '로그인 시도'}
                          {currentStep === 2 && '해킹 공격 실행'}
                          {currentStep === 3 && '로그인 시도'}
                        </span>
                      </>
                    )}
                  </button>
                </form>

              </div>

              {/* [우측 5칸] 심플 메모리 모니터 */}
              <div className="lg:col-span-5 space-y-4">

                <div className={`border-2 rounded-3xl p-4 transition-all flex items-center justify-between gap-3 ${
                  securityPatch ? 'bg-cyan-950/40 border-cyan-500/50' : 'bg-slate-900/90 border-slate-800'
                }`}>
                  <div className="flex items-center gap-2.5">
                    <Shield className={`w-5 h-5 ${securityPatch ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-sm font-extrabold text-white">보안 패치 (길이 검사)</div>
                      <div className="text-xs text-slate-400">
                        {securityPatch ? '10자 초과 차단 ON' : '길이 검사 OFF'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      setSecurityPatch(!securityPatch);
                      playKeySound();
                    }}
                    aria-label="보안 패치 토글"
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      securityPatch ? 'bg-cyan-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                        securityPatch ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-sm font-extrabold text-white">서버 메모리</h3>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {Math.min(password.length, 10)} / 10 칸
                    </span>
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
                    {passwordSlots.map((slot) => (
                      <div
                        key={`slot-${slot.index}`}
                        className={`h-11 rounded-lg border-2 flex items-center justify-center font-mono text-base font-black ${
                          slot.filled
                            ? 'bg-indigo-600/30 border-indigo-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-600'
                        }`}
                      >
                        {slot.filled ? slot.char : '·'}
                      </div>
                    ))}
                  </div>

                  <div className={`px-3 py-2 rounded-xl border-2 flex items-center gap-2 text-xs font-bold ${
                    securityPatch
                      ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200'
                      : isPrivilegeOverwritten
                      ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse'
                      : 'bg-slate-950 border-dashed border-slate-700 text-slate-400'
                  }`}>
                    {securityPatch ? (
                      <>
                        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>🛡️ 방패 작동 중 (10자 초과 차단)</span>
                      </>
                    ) : isPrivilegeOverwritten ? (
                      <>
                        <ArrowDown className="w-4 h-4 text-red-400 shrink-0 animate-bounce" />
                        <span>💥 넘친 글자가 아래 칸 덮어씀!</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-slate-500 shrink-0" />
                        <span>경계선 (검사 없음)</span>
                      </>
                    )}
                  </div>

                  <div className={`p-3 rounded-2xl border-2 ${
                    isPrivilegeOverwritten ? 'bg-red-950/70 border-red-500' : 'bg-slate-950/70 border-slate-800'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-300">관리자 스위치</span>
                      <span className={`px-2 py-0.5 rounded-lg font-mono text-xs font-black flex items-center gap-1 ${
                        isPrivilegeOverwritten ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {isPrivilegeOverwritten ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        <span>{isPrivilegeOverwritten ? '열림!' : '0 (잠김)'}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {Array.from({ length: AUTH_FLAG_LIMIT }).map((_, idx) => {
                        const overChar = overflowChars[idx];
                        return (
                          <div
                            key={`flag-${idx}`}
                            className={`h-11 rounded-lg border-2 flex items-center justify-center font-mono text-base font-black ${
                              overChar
                                ? 'bg-red-600/40 border-red-400 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-500'
                            }`}
                          >
                            {overChar || '0'}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </main>
        </>
      )}

      {/* ===================================================================== */}
      {/* 간략한 결과 모달                                                       */}
      {/* ===================================================================== */}
      {resultModal && resultModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className={`border-2 rounded-3xl p-6 shadow-2xl space-y-4 max-w-md w-full animate-in zoom-in-95 duration-200 ${
            resultModal.type === 'overflow'
              ? 'bg-slate-900 border-emerald-500/60'
              : resultModal.type === 'blocked'
              ? 'bg-slate-900 border-cyan-500/60'
              : 'bg-slate-900 border-amber-500/50'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${
                resultModal.type === 'overflow'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                  : resultModal.type === 'blocked'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-400'
                  : 'bg-amber-500/20 border-amber-400 text-amber-400'
              }`}>
                {resultModal.type === 'overflow' && <Unlock className="w-5 h-5" />}
                {resultModal.type === 'blocked' && <ShieldCheck className="w-5 h-5" />}
                {resultModal.type === 'mismatch' && <Lock className="w-5 h-5" />}
              </div>
              <h2 className="text-lg font-black text-white">
                {resultModal.title}
              </h2>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
              {resultModal.summary}
            </p>

            <div className="flex gap-2">
              {resultModal.step === 1 && (
                <button
                  onClick={() => {
                    setResultModal(null);
                    switchStep(2);
                  }}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl text-sm flex items-center justify-center gap-1.5"
                >
                  <span>2단계 해킹해보기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {resultModal.step === 2 && (
                <button
                  onClick={() => {
                    setResultModal(null);
                    switchStep(3);
                  }}
                  className="flex-1 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold rounded-xl text-sm flex items-center justify-center gap-1.5"
                >
                  <span>3단계 패치 테스트</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {resultModal.step === 3 && (
                <button
                  onClick={goToHome}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>완료! 처음으로</span>
                </button>
              )}

              <button
                onClick={() => setResultModal(null)}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-sm"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
