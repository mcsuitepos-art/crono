export type AlertType = "elapsed" | "remaining";

export type PAESAlert = {
  id: string;
  type: AlertType;
  minutes: number;
  message: string;
  enabled: boolean;
  voice: boolean;
  sound: boolean;
  soundUrl?: string;
  triggered: boolean;
};

export type PAESTest = {
  id: string;
  name: string;
  durationMinutes: number;
  color: string;
  alerts: PAESAlert[];
};

export type TimerState = {
  isRunning: boolean;
  isPaused: boolean;
  startTimestamp: number | null;
  endTimestamp: number | null;
  pausedAt: number | null;
  pausedRemaining: number | null;
  lastTick: number;
};

export type PAESTimerPersistedState = {
  selectedId: string;
  timerState: TimerState;
  alertsByTest?: Record<string, PAESAlert[]>;
};

// Legacy types for migration
export type LegacyAlert = {
  id: string;
  type: AlertType;
  minutes: number;
  message: string;
  enabled: boolean;
  voice: boolean;
  sound: boolean;
  soundUrl?: string;
};

export type LegacyProfile = {
  id: string;
  alerts: LegacyAlert[];
};

export type LegacyPersistedState = {
  profiles?: LegacyProfile[];
  alertsByTest?: Record<string, PAESAlert[]>;
};
