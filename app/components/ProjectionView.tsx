import type { PAESTest } from "../lib/types";

type Props = {
  profile: PAESTest;
  remainingMilliseconds: number;
  progress: number;
  estimatedEnd: string;
  activeAlert: string | null;
  isRunning: boolean;
  onCloseFullScreen: () => void;
  isFullScreen: boolean;
};

function formatRemaining(milliseconds: number) {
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
}

export function ProjectionView({
  profile,
  remainingMilliseconds,
  progress,
  estimatedEnd,
  activeAlert,
  isRunning,
  onCloseFullScreen,
  isFullScreen,
}: Props) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-black/95 p-8 shadow-2xl ring-1 ring-white/10 text-white backdrop-blur-xl sm:p-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.36em] text-cyan-300/80">
            Modo proyección
          </p>

          <h2 className="text-3xl font-semibold text-white sm:text-4xl">
            {profile.name}
          </h2>

          <p className="text-sm text-slate-400">
            Duración: {profile.durationMinutes} minutos
          </p>
        </div>

        <button
          type="button"
          onClick={onCloseFullScreen}
          className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:border-cyan-300/40 hover:bg-white/10"
        >
          {isFullScreen
            ? "Salir de pantalla completa"
            : "Ver modo proyección"}
        </button>
      </div>

      <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center shadow-inner shadow-black/5 sm:p-14">
        <div className="mx-auto mb-6 flex min-h-[180px] items-center justify-center rounded-3xl border border-cyan-400/20 bg-black/40 px-8">
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-end justify-center gap-0 font-mono tabular-nums">
              <span className="min-w-[3ch] text-center text-7xl font-black tracking-tight text-white sm:text-8xl md:text-9xl">
                {formatRemaining(remainingMilliseconds).hours}
              </span>
              <span className="text-7xl font-black text-white sm:text-8xl md:text-9xl">:</span>
              <span className="min-w-[3ch] text-center text-7xl font-black tracking-tight text-white sm:text-8xl md:text-9xl">
                {formatRemaining(remainingMilliseconds).minutes}
              </span>
              <span className="text-7xl font-black text-white sm:text-8xl md:text-9xl">:</span>
              <span className="min-w-[3ch] text-center text-7xl font-black tracking-tight text-white sm:text-8xl md:text-9xl">
                {formatRemaining(remainingMilliseconds).seconds}
              </span>
              <span className="text-4xl font-semibold text-slate-400 sm:text-5xl">.</span>
              <span className="min-w-[4ch] text-center text-4xl font-semibold text-slate-400 sm:text-5xl">
                {formatRemaining(remainingMilliseconds).ms}
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto mb-6 h-4 max-w-3xl overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-sky-500 to-violet-500 transition-all duration-500"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, progress * 100),
              )}%`,
            }}
          />
        </div>

        <div className="grid gap-3 text-left text-sm text-slate-300 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              Hora estimada de término
            </p>

            <p className="mt-2 text-lg font-semibold text-white">
              {estimatedEnd}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              Estado
            </p>

            <p className="mt-2 text-lg font-semibold text-white">
              {isRunning ? "En curso" : "En espera"}
            </p>
          </div>
        </div>

        {activeAlert ? (
          <div className="mt-8 rounded-3xl border border-cyan-400/25 bg-cyan-500/10 p-5 text-left text-sm text-cyan-100 shadow-lg shadow-cyan-500/10">
            <p className="font-semibold uppercase tracking-[0.2em] text-cyan-100/80">
              Alerta
            </p>

            <p className="mt-2 text-base leading-7">
              {activeAlert}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}