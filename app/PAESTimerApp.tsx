"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Icon } from "@iconify/react";
import { AlertEditor } from "./components/AlertEditor";
import type { PAESAlert, PAESTest, TimerState } from "./lib/types";
import { loadPersistedState, savePersistedState } from "./lib/storage";

const defaultTests: PAESTest[] = [
  {
    id: "lectora",
    name: "Competencia Lectora",
    durationMinutes: 150,
    color: "from-blue-500 to-violet-500",
    alerts: [
      {
        id: "alert-lectora-60",
        type: "remaining",
        minutes: 60,
        message: "Quedan 60 minutos",
        enabled: true,
        voice: false,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
      {
        id: "alert-lectora-15",
        type: "remaining",
        minutes: 15,
        message: "Quedan 15 minutos",
        enabled: true,
        voice: true,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
    ],
  },
  {
    id: "matematica-1",
    name: "Competencia Matemática M1",
    durationMinutes: 140,
    color: "from-cyan-500 to-sky-500",
    alerts: [
      {
        id: "alert-m1-60",
        type: "elapsed",
        minutes: 60,
        message: "Han pasado 60 minutos",
        enabled: true,
        voice: true,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
      {
        id: "alert-m1-60",
        type: "remaining",
        minutes: 60,
        message: "Quedan 60 minutos",
        enabled: true,
        voice: false,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
      {
        id: "alert-m1-15",
        type: "remaining",
        minutes: 15,
        message: "Quedan 15 minutos",
        enabled: true,
        voice: false,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
      {
        id: "alert-m1-5",
        type: "remaining",
        minutes: 5,
        message: "Últimos 5 minutos",
        enabled: true,
        voice: true,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
    ],
  },
  {
    id: "matematica-2",
    name: "Competencia Matemática M2",
    durationMinutes: 140,
    color: "from-sky-500 to-indigo-500",
    alerts: [
      {
        id: "alert-m2-60",
        type: "remaining",
        minutes: 60,
        message: "Quedan 60 minutos",
        enabled: true,
        voice: false,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
      {
        id: "alert-m2-15",
        type: "remaining",
        minutes: 15,
        message: "Quedan 15 minutos",
        enabled: true,
        voice: true,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
    ],
  },
  {
    id: "ciencias",
    name: "Ciencias",
    durationMinutes: 160,
    color: "from-emerald-500 to-lime-500",
    alerts: [
      {
        id: "alert-ciencias-60",
        type: "remaining",
        minutes: 60,
        message: "Quedan 60 minutos",
        enabled: true,
        voice: false,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
      {
        id: "alert-ciencias-15",
        type: "remaining",
        minutes: 15,
        message: "Quedan 15 minutos",
        enabled: true,
        voice: true,
        sound: true,
        soundUrl: "/sounds/notification.mp3",
        triggered: false,
      },
    ],
  },
  {
    id: "historia-cs",
    name: "Historia y Ciencias Sociales",
    durationMinutes: 120,
    color: "from-violet-500 to-fuchsia-500",
    alerts: [],
  },
];

const defaultTimerState: TimerState = {
  isRunning: false,
  isPaused: false,
  startTimestamp: null,
  endTimestamp: null,
  pausedAt: null,
  pausedRemaining: null,
  lastTick: Date.now(),
};

const formatClock = (date: Date) => {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

const formatMinutesLabel = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h${m ? ` ${m}m` : ""}`;
};

const formatDuration = (milliseconds: number) => {
  const totalMs = Math.max(0, Math.floor(milliseconds));
  const hours = Math.floor(totalMs / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMs % 60_000) / 1000);
  const ms = totalMs % 1000;

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    ms: String(ms).padStart(3, "0"),
  };
};

let beepAudioContext: AudioContext | null = null;
let alertAudioElement: HTMLAudioElement | null = null;

const getAudioContext = async () => {
  if (typeof window === "undefined") return null;
  try {
    if (!beepAudioContext) {
      beepAudioContext = new AudioContext();
    }
    if (beepAudioContext.state === "suspended") {
      await beepAudioContext.resume();
    }
    return beepAudioContext;
  } catch (error) {
    console.warn("AudioContext no disponible", error);
    return null;
  }
};

const prepareAlertAudio = async (soundUrl = "/sounds/notification.mp3") => {
  if (typeof window === "undefined") return;

  try {
    const resolvedUrl = new URL(soundUrl, window.location.href).toString();
    if (!alertAudioElement || alertAudioElement.src !== resolvedUrl) {
      alertAudioElement = new Audio(resolvedUrl);
      alertAudioElement.preload = "auto";
      alertAudioElement.muted = true;
      await alertAudioElement.play();
      alertAudioElement.pause();
      alertAudioElement.currentTime = 0;
      alertAudioElement.muted = false;
    }
  } catch {
    // Puede bloquearse por autoplay, no es crítico.
  }
};

const playAlertSound = async (soundUrl?: string): Promise<void> => {
  const url = soundUrl || "/sounds/notification.mp3";
  const resolvedUrl = typeof window !== "undefined" ? new URL(url, window.location.href).toString() : url;

  try {
    if (alertAudioElement?.src === resolvedUrl) {
      alertAudioElement.currentTime = 0;
      await alertAudioElement.play();
      return new Promise((resolve) => {
        if (alertAudioElement) {
          alertAudioElement.onended = () => resolve();
        } else {
          resolve();
        }
      });
    }

    const audio = new Audio(url);
    audio.preload = "auto";
    await audio.play();
    return new Promise((resolve) => {
      audio.onended = () => resolve();
    });
  } catch (error) {
    console.warn("No se pudo reproducir el audio de alerta", error);
  }

  const context = await getAudioContext();
  if (!context) return;

  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.value = 0.16;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.14);
    return new Promise((resolve) => {
      oscillator.onended = () => resolve();
    });
  } catch (error) {
    console.warn("No se pudo reproducir el sonido de alerta", error);
  }
};

const speakMessage = (message: string) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = "es-419"; // Español latinoamericano

  const chooseLatinSpanishVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice = voices.find((voice) => {
      const lang = voice.lang.toLowerCase();
      return lang === "es-419" || lang.startsWith("es-") || lang === "es";
    });
    if (spanishVoice) utterance.voice = spanishVoice;
  };

  chooseLatinSpanishVoice();
  if (!utterance.voice) {
    window.speechSynthesis.onvoiceschanged = () => {
      chooseLatinSpanishVoice();
      if (utterance.voice) {
        window.speechSynthesis.speak(utterance);
      }
    };
  }

  utterance.rate = 0.8; // Más lento para menos robótico
  utterance.pitch = 1.0; // Tono normal
  utterance.volume = 1; // Volumen máximo
  if (!utterance.voice || utterance.voice.lang.toLowerCase().startsWith("es")) {
    window.speechSynthesis.speak(utterance);
  }
};

const resetAlerts = (test: PAESTest) => test.alerts.map((alert) => ({ ...alert, triggered: false }));

export default function PAESTimerApp() {
  const [tests, setTests] = useState<PAESTest[]>(defaultTests);
  const [selectedTestId, setSelectedTestId] = useState(defaultTests[0].id);
  const [timerState, setTimerState] = useState<TimerState>(defaultTimerState);
  const [toast, setToast] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [autoFullScreen, setAutoFullScreen] = useState(true);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [isTestSelectorOpen, setIsTestSelectorOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stateRef = useRef({ tests, selectedTestId, timerState });

  const currentTest = useMemo(
    () => tests.find((test) => test.id === selectedTestId) ?? tests[0],
    [tests, selectedTestId],
  );

  useEffect(() => {
    const persisted = loadPersistedState();
    if (persisted) {
      const legacyProfiles = (persisted as any).profiles;
      const alertsByTest: Record<string, PAESAlert[]> = persisted.alertsByTest ?? {};

      if (Array.isArray(legacyProfiles)) {
        legacyProfiles.forEach((profile: any) => {
          if (profile?.id && Array.isArray(profile.alerts)) {
            alertsByTest[profile.id] = profile.alerts.map((alert: any) => ({ ...alert, triggered: false }));
          }
        });
      }

      setTests(
        defaultTests.map((test) => ({
          ...test,
          alerts: alertsByTest[test.id] ?? test.alerts,
        })),
      );
      setSelectedTestId(persisted.selectedId ?? defaultTests[0].id);
      setTimerState(persisted.timerState);
    }
  }, []);

  useEffect(() => {
    stateRef.current = { tests, selectedTestId, timerState };
    savePersistedState({
      selectedId: selectedTestId,
      timerState,
      alertsByTest: tests.reduce<Record<string, PAESAlert[]>>((acc, test) => {
        acc[test.id] = test.alerts;
        return acc;
      }, {}),
    });
  }, [tests, selectedTestId, timerState]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullScreen(Boolean(document.fullscreenElement));
    window.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => window.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTestSelectorOpen && !(event.target as Element).closest('.test-selector')) {
        setIsTestSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isTestSelectorOpen]);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === " ") {
        event.preventDefault();
        if (!timerState.isRunning) {
          handleStart();
        } else if (timerState.isPaused) {
          handleResume();
        } else {
          handlePause();
        }
      }
      if (event.key.toLowerCase() === "r") {
        handleRestart();
      }
      if (event.key.toLowerCase() === "f") {
        handleToggleProjection();
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [timerState]);

  useEffect(() => {
    if (!timerState.isRunning || timerState.isPaused) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      const current = stateRef.current.tests.find((test) => test.id === stateRef.current.selectedTestId);
      if (!current || !stateRef.current.timerState.endTimestamp || !stateRef.current.timerState.startTimestamp) return;

      const remainingMs = Math.max(0, stateRef.current.timerState.endTimestamp - now);
      if (remainingMs <= 0) {
        setTimerState((prev) => ({
          ...prev,
          isRunning: false,
          isPaused: false,
          pausedAt: null,
          pausedRemaining: null,
          startTimestamp: null,
          endTimestamp: null,
          lastTick: now,
        }));
        setToast("Ensayo finalizado");
        return;
      }

      const updatedTests = stateRef.current.tests.map((test) => {
        if (test.id !== stateRef.current.selectedTestId) return test;

        const alerts = test.alerts.map((alert) => {
          if (!alert.enabled || alert.triggered) return alert;
          
          // Calcular el tiempo transcurrido del cronómetro considerando pausas
          const now = Date.now();
          const elapsedMs = stateRef.current.timerState.isRunning
            ? stateRef.current.timerState.isPaused
              ? Math.max(0, totalDurationMs - (stateRef.current.timerState.pausedRemaining ?? totalDurationMs))
              : stateRef.current.timerState.startTimestamp
              ? Math.max(0, now - stateRef.current.timerState.startTimestamp)
              : 0
            : 0;
          
          const elapsedMinutes = elapsedMs / (60 * 1000);
          const remainingMinutes = (totalDurationMs - elapsedMs) / (60 * 1000);
          
          const shouldTrigger = alert.type === "elapsed" 
            ? elapsedMinutes >= alert.minutes
            : remainingMinutes <= alert.minutes;

          if (shouldTrigger) {
            if (alert.sound && alert.voice) {
              playAlertSound(alert.soundUrl).then(() => speakMessage(alert.message));
            } else {
              if (alert.sound) void playAlertSound(alert.soundUrl);
              if (alert.voice) speakMessage(alert.message);
            }
            setToast(alert.message);
            return { ...alert, triggered: true };
          }

          return alert;
        });

        return { ...test, alerts };
      });

      setTests(updatedTests);
      setTimerState((prev) => ({ ...prev, lastTick: now }));
    }, 50);

    return () => window.clearInterval(interval);
  }, [timerState.isRunning, timerState.isPaused]);

  const totalDurationMs = currentTest.durationMinutes * 60 * 1000;
  const now = Date.now();
  const remainingMs = timerState.isRunning
    ? timerState.isPaused
      ? timerState.pausedRemaining ?? 0
      : timerState.endTimestamp
      ? Math.max(0, timerState.endTimestamp - now)
      : 0
    : totalDurationMs;
  const remainingTime = formatDuration(remainingMs);
  const elapsedMs = timerState.isRunning
    ? timerState.isPaused
      ? Math.max(0, totalDurationMs - (timerState.pausedRemaining ?? totalDurationMs))
      : timerState.startTimestamp
      ? Math.max(0, now - timerState.startTimestamp)
      : 0
    : 0;
  const progress = totalDurationMs > 0 ? Math.min(1, elapsedMs / totalDurationMs) : 0;
  const estimatedEnd = timerState.isPaused
    ? "Pausado"
    : timerState.isRunning && timerState.endTimestamp
    ? formatClock(new Date(timerState.endTimestamp))
    : formatClock(new Date(now + totalDurationMs));

  const activeAlert = toast;
  const isFullscreenTimerView = isFullScreen && timerState.isRunning;

  const buildExport = () => {
    const alertsByTest = tests.reduce<Record<string, PAESAlert[]>>((acc, test) => {
      acc[test.id] = test.alerts;
      return acc;
    }, {});

    const payload = JSON.stringify({ selectedId: selectedTestId, timerState, alertsByTest }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "paes-timer-config.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        selectedId?: string;
        timerState?: TimerState;
        alertsByTest?: Record<string, PAESAlert[]>;
        profiles?: any[];
      };

      const alertsByTest = parsed.alertsByTest ?? {};
      if (Array.isArray(parsed.profiles)) {
        parsed.profiles.forEach((profile) => {
          if (profile?.id && Array.isArray(profile.alerts)) {
            alertsByTest[profile.id] = profile.alerts.map((alert: any) => ({ ...alert, triggered: false }));
          }
        });
      }

      setTests(
        defaultTests.map((test) => ({
          ...test,
          alerts: alertsByTest[test.id] ?? test.alerts,
        })),
      );
      setSelectedTestId(parsed.selectedId ?? defaultTests[0].id);
      setTimerState({ ...defaultTimerState, ...parsed.timerState, lastTick: Date.now() });
      setImportMessage("Importación completada");
    } catch (error) {
      setImportMessage("No se pudo importar el archivo. Verifique el formato.");
    }
  };

  const handleTestSound = () => {
    void prepareAlertAudio();
    void playAlertSound();
    setToast("Prueba de sonido activada");
  };

  const handleTestVoice = () => {
    speakMessage("Alerta de prueba");
    setToast("Prueba de voz activada");
  };

  const handleStart = () => {
    const now = Date.now();
    void prepareAlertAudio();
    void getAudioContext();
    const endTimestamp = now + totalDurationMs;
    setTests((prev) => prev.map((test) => (test.id === currentTest.id ? { ...test, alerts: resetAlerts(test) } : test)));
    setTimerState({
      isRunning: true,
      isPaused: false,
      startTimestamp: now,
      endTimestamp,
      pausedAt: null,
      pausedRemaining: null,
      lastTick: now,
    });
    setToast("Ensayo iniciado");

    if (autoFullScreen && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => undefined);
    }
  };

  const handlePause = () => {
    if (!timerState.isRunning || timerState.isPaused || !timerState.endTimestamp) return;
    const now = Date.now();
    setTimerState((prev) => ({
      ...prev,
      isPaused: true,
      pausedAt: now,
      pausedRemaining: Math.max(0, prev.endTimestamp! - now),
      endTimestamp: null,
      lastTick: now,
    }));
    setToast("Ensayo pausado");
  };

  const handleResume = () => {
    if (!timerState.isRunning || !timerState.isPaused || timerState.pausedRemaining === null) return;
    const now = Date.now();
    setTimerState((prev) => ({
      ...prev,
      isPaused: false,
      pausedAt: null,
      endTimestamp: now + prev.pausedRemaining!,
      pausedRemaining: null,
      lastTick: now,
    }));
    setToast("Ensayo reanudado");
  };

  const handleRestart = () => {
    const now = Date.now();
    const endTimestamp = now + totalDurationMs;
    setTests((prev) => prev.map((test) => (test.id === currentTest.id ? { ...test, alerts: resetAlerts(test) } : test)));
    setTimerState({
      isRunning: true,
      isPaused: false,
      startTimestamp: now,
      endTimestamp,
      pausedAt: null,
      pausedRemaining: null,
      lastTick: now,
    });
    setToast("Ensayo reiniciado");
  };

  const handleStop = () => {
    setTimerState(defaultTimerState);
    setToast("Ensayo finalizado");
  };

  const handleToggleProjection = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => undefined);
    }
  };

  const updateCurrentTest = (patch: Partial<PAESTest>) => {
    setTests((prev) => prev.map((test) => (test.id === currentTest.id ? { ...test, ...patch } : test)));
  };

  const updateAlerts = (alerts: PAESAlert[]) => {
    setTests((prev) => prev.map((test) => (test.id === currentTest.id ? { ...test, alerts } : test)));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleImport(file);
    event.target.value = "";
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className={isFullscreenTimerView ? "hidden" : "border-b border-white/10 bg-slate-950/90 px-6 py-3.5 backdrop-blur-xl sm:px-8"}>
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <Icon icon="mdi:clock-outline" className="h-6 w-6 text-cyan-300" />
          <h1 className="text-left text-2xl font-black uppercase tracking-[0.32em] leading-none text-transparent bg-gradient-to-r from-cyan-300 via-slate-100 to-violet-300 bg-clip-text drop-shadow-[0_10px_30px_rgba(56,189,248,0.16)] sm:text-3xl">
            CRONÓMETRO PAES
          </h1>
        </div>
      </header>

      <main className={isFullscreenTimerView ? "flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4" : "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 p-6 sm:p-8"}>
        <div className={isFullscreenTimerView ? "w-full max-w-4xl" : "grid gap-6 xl:grid-cols-[minmax(320px,420px)_1fr]"}>
          <section className={isFullscreenTimerView ? "hidden" : "rounded-[2rem] border border-white/10 bg-slate-900/85 p-6 shadow-2xl shadow-black/20"}>
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-300/80">Prueba</p>
                <h2 className="mt-3 text-xl font-semibold text-white">{currentTest.name}</h2>
                <p className="mt-2 text-sm text-slate-400">Duración por defecto editable.</p>
              </div>

              <div className="space-y-2 max-w-md">
                <label className="block text-sm font-medium text-slate-300">
                  Selecciona prueba
                </label>
                <div className="relative test-selector">
                  <button
                    type="button"
                    onClick={() => setIsTestSelectorOpen(!isTestSelectorOpen)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-950/95 px-4 py-1.5 text-left text-white focus:border-cyan-300 focus:ring-2 focus:ring-cyan-500/20"
                  >
                    <span className="mr-2">{currentTest.name}</span>
                    <Icon
                      icon="mdi:chevron-down"
                      className={`h-5 w-5 transition-transform duration-200 ${isTestSelectorOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isTestSelectorOpen && (
                    <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/95 py-1 shadow-lg">
                      {tests.map((test) => (
                        <button
                          key={test.id}
                          type="button"
                          onClick={() => {
                            setSelectedTestId(test.id);
                            setIsTestSelectorOpen(false);
                          }}
                          className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-slate-800/50 focus:bg-slate-800/50 focus:outline-none"
                        >
                          <span>{test.name}</span>
                          {test.id === selectedTestId && (
                            <Icon icon="mdi:check" className="h-4 w-4 text-cyan-400" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm text-slate-300">
                  Duración (minutos)
                  <input
                    type="number"
                    min={20}
                    max={300}
                    value={currentTest.durationMinutes}
                    onChange={(event) => updateCurrentTest({ durationMinutes: Number(event.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/95 px-4 py-1.5 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </label>
              </div>
            </div>
          </section>

          <section className={isFullscreenTimerView ? "rounded-[2rem] border border-white/10 bg-slate-900/95 p-6 shadow-2xl shadow-black/40" : "rounded-[2rem] border border-white/10 bg-slate-900/85 p-6 shadow-2xl shadow-black/20"}>
            <div className="grid gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Control principal</p>
                    <h2 className="text-2xl font-semibold text-white">Temporizador</h2>
                  </div>
                  <span className="inline-flex rounded-full bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.26em] text-cyan-300">
                    {timerState.isRunning ? (timerState.isPaused ? "Pausado" : "En curso") : "Detenido"}
                  </span>
                </div>

                <div className="flex flex-col rounded-[2rem] bg-slate-950/95 px-8 pt-5 pb-4 shadow-inner shadow-black/20">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500 text-center">Tiempo restante</p>
                  <div className="mt-16 mb-16 flex flex-col items-center justify-center">
                    <div className="flex items-end justify-center gap-0">
                      <span className="min-w-[3ch] text-center text-6xl font-['Orbitron'] font-semibold tracking-tight text-white tabular-nums sm:text-7xl">
                        {remainingTime.hours}
                      </span>
                      <span className="text-6xl font-['Orbitron'] font-semibold text-white sm:text-7xl tracking-[-0.15em]">:</span>
                      <span className="min-w-[3ch] text-center text-6xl font-['Orbitron'] font-semibold tracking-tight text-white tabular-nums sm:text-7xl">
                        {remainingTime.minutes}
                      </span>
                      <span className="text-6xl font-['Orbitron'] font-semibold text-white sm:text-7xl tracking-[-0.15em]">:</span>
                      <span className="min-w-[3ch] text-center text-6xl font-['Orbitron'] font-semibold tracking-tight text-white tabular-nums sm:text-7xl">
                        {remainingTime.seconds}
                      </span>
                      <span className="text-4xl font-['Orbitron'] font-semibold text-slate-400 sm:text-5xl tracking-[-0.15em]">.</span>
                      <span className="min-w-[4ch] text-center text-4xl font-['Orbitron'] font-semibold tracking-tight text-slate-400 tabular-nums sm:text-5xl">
                        {remainingTime.ms}
                      </span>
                    </div>
                  </div>
                  <div className="mt-auto flex justify-center">
                    <p className="inline-flex items-center rounded-full bg-slate-800/50 px-4 py-1 text-sm font-medium text-slate-300 border border-slate-700/50">
                      Finaliza a las {estimatedEnd}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={!timerState.isRunning ? handleStart : (timerState.isPaused ? handleResume : handlePause)}
                  className="w-12 h-12 rounded-lg bg-cyan-500 flex items-center justify-center text-white transition hover:bg-cyan-400"
                  title={!timerState.isRunning ? "Iniciar ensayo" : (timerState.isPaused ? "Reanudar" : "Pausar")}
                >
                  <Icon icon={!timerState.isRunning ? "mdi:play" : (timerState.isPaused ? "mdi:play" : "mdi:pause")} width="24" height="24" />
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-12 h-12 rounded-lg bg-indigo-500 flex items-center justify-center text-white transition hover:bg-indigo-400"
                  title="Reiniciar ensayo"
                >
                  <Icon icon="mdi:refresh" width="24" height="24" />
                </button>
                <button
                  type="button"
                  onClick={handleStop}
                  className="w-12 h-12 rounded-lg bg-rose-500 flex items-center justify-center text-white transition hover:bg-rose-400"
                  title="Finalizar ensayo"
                >
                  <Icon icon="mdi:stop" width="24" height="24" />
                </button>
                <span className="text-slate-500">|</span>
                <button
                  type="button"
                  onClick={handleToggleProjection}
                  className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-white transition hover:bg-slate-700"
                  title="Pantalla completa"
                >
                  <Icon icon="mdi:fullscreen" width="20" height="20" />
                </button>
                <div className="flex-1"></div>
                <button
                  type="button"
                  onClick={handleTestSound}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                >
                  Probar sonido
                </button>
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                >
                  Probar voz
                </button>
              </div>

            </div>
          </section>
        </div>

        <div className={isFullscreenTimerView ? "hidden" : "grid gap-6"}>
          <div className="space-y-6">
            <AlertEditor alerts={currentTest.alerts} onUpdateAlerts={updateAlerts} />
          </div>

        </div>

        <div className={isFullscreenTimerView ? "hidden" : "rounded-[2rem] border border-white/10 bg-slate-900/85 px-6 py-5 text-sm text-slate-300 shadow-2xl shadow-black/20"}>
          {importMessage ? <p className="text-sm text-emerald-300">{importMessage}</p> : null}
          <p className="mt-1">
            Los datos se guardan automáticamente en localStorage. Si recargas, el temporizador y las alertas continúan activas.
          </p>
          <p className="mt-2 text-slate-500">
            Atajos: <span className="font-semibold text-white">Space</span> iniciar/pausar, <span className="font-semibold text-white">R</span> reiniciar, <span className="font-semibold text-white">F</span> pantalla completa.
          </p>
        </div>
      </main>
    </div>
  );
}
