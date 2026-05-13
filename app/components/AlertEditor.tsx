"use client";

import { useMemo, useState } from "react";
import type { PAESAlert } from "../lib/types";

const alertTemplates = [
  { type: "remaining", minutes: 60, message: "Quedan 60 minutos" },
  { type: "remaining", minutes: 15, message: "Quedan 15 minutos" },
  { type: "remaining", minutes: 5, message: "Últimos 5 minutos" },
  { type: "elapsed", minutes: 30, message: "Han pasado 30 minutos" },
] as const;

type Props = {
  alerts: PAESAlert[];
  onUpdateAlerts: (updated: PAESAlert[]) => void;
};

export function AlertEditor({ alerts, onUpdateAlerts }: Props) {
  const [draftMinutes, setDraftMinutes] = useState(15);
  const [draftType, setDraftType] = useState<PAESAlert["type"]>("remaining");
  const [draftMessage, setDraftMessage] = useState("Quedan 15 minutos");
  const [draftSound, setDraftSound] = useState(true);
  const [draftVoice, setDraftVoice] = useState(false);
  const [isAddingAlert, setIsAddingAlert] = useState(false);
  const [messageEdited, setMessageEdited] = useState(false);

  const getDefaultMessage = (type: PAESAlert["type"], minutes: number) =>
    type === "remaining"
      ? `Quedan ${minutes} minutos`
      : `Han pasado ${minutes} minutos`;

  const totalAlerts = alerts.length;
  const sortedAlerts = useMemo(
    () => [...alerts].sort((a, b) => a.minutes - b.minutes || a.type.localeCompare(b.type)),
    [alerts],
  );

  const startAddAlert = () => {
    setDraftType("remaining");
    setDraftMinutes(15);
    setDraftMessage(getDefaultMessage("remaining", 15));
    setDraftSound(true);
    setDraftVoice(false);
    setMessageEdited(false);
    setIsAddingAlert(true);
  };

  const cancelAddAlert = () => {
    setIsAddingAlert(false);
    setDraftType("remaining");
    setDraftMinutes(15);
    setDraftMessage(getDefaultMessage("remaining", 15));
    setDraftSound(true);
    setDraftVoice(false);
    setMessageEdited(false);
  };

  const saveAlert = () => {
    const next = {
      id: crypto.randomUUID(),
      type: draftType,
      minutes: Math.max(1, draftMinutes),
      message: draftMessage.trim() || getDefaultMessage(draftType, Math.max(1, draftMinutes)),
      enabled: true,
      voice: draftVoice,
      sound: draftSound,
      soundUrl: "/sounds/notification.mp3",
      triggered: false,
    };
    onUpdateAlerts([...alerts, next]);
    cancelAddAlert();
  };

  const handleDraftTypeChange = (value: PAESAlert["type"]) => {
    setDraftType(value);
    if (!messageEdited) {
      setDraftMessage(getDefaultMessage(value, draftMinutes));
    }
  };

  const handleDraftMinutesChange = (minutes: number) => {
    setDraftMinutes(minutes);
    if (!messageEdited) {
      setDraftMessage(getDefaultMessage(draftType, minutes));
    }
  };

  const handleDraftMessageChange = (value: string) => {
    setDraftMessage(value);
    setMessageEdited(value !== getDefaultMessage(draftType, draftMinutes));
  };

  const updateAlert = (id: string, patch: Partial<PAESAlert>) => {
    onUpdateAlerts(alerts.map((alert) => (alert.id === id ? { ...alert, ...patch } : alert)));
  };

  const deleteAlert = (id: string) => {
    onUpdateAlerts(alerts.filter((alert) => alert.id !== id));
  };

  const applyTemplate = (template: typeof alertTemplates[number]) => {
    setDraftType(template.type);
    setDraftMinutes(template.minutes);
    setDraftMessage(template.message);
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/95 p-6 shadow-xl shadow-slate-950/20">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-white">Alertas automáticas</h3>
              <div className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 border border-white/10 text-slate-400 transition hover:bg-slate-800 hover:text-white">
                <span className="text-sm font-bold">i</span>
                <div className="pointer-events-none absolute left-full top-1/2 z-10 hidden w-72 -translate-y-1/2 rounded-2xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 shadow-xl shadow-black/40 group-hover:block">
                  Atajos rápidos: Space iniciar/pausar, R reiniciar, F pantalla completa.
                </div>
              </div>
            </div>
            <p className="mt-1 text-sm text-slate-400">Configura avisos por tiempo transcurrido o restante.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{totalAlerts} alertas</p>
          <button
            type="button"
            onClick={startAddAlert}
            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-400"
          >
            <span className="text-lg leading-none">+</span>
            Agregar
          </button>
        </div>
      </div>

      {isAddingAlert ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-black/30">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xl font-semibold text-white">Nueva alerta</h4>
                <p className="text-sm text-slate-400">Configura el tipo, minutos y mensaje de la alerta.</p>
              </div>
              <button
                type="button"
                onClick={cancelAddAlert}
                className="rounded-2xl bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                Cerrar
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300">Tipo de alerta</label>
                <select
                  value={draftType}
                  onChange={(event) => handleDraftTypeChange(event.target.value as PAESAlert["type"])}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                >
                  <option value="remaining">Tiempo restante</option>
                  <option value="elapsed">Tiempo transcurrido</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300">Minutos</label>
                <input
                  type="number"
                  min={1}
                  value={draftMinutes}
                  onChange={(event) => handleDraftMinutesChange(Number(event.target.value))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300">Mensaje</label>
                <input
                  type="text"
                  value={draftMessage}
                  onChange={(event) => handleDraftMessageChange(event.target.value)}
                  placeholder="Ej. Quedan 15 minutos"
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={draftSound}
                    onChange={(event) => setDraftSound(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                  />
                  Reproducir sonido
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={draftVoice}
                    onChange={(event) => setDraftVoice(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                  />
                  Leer mensaje
                </label>
              </div>

              <p className="text-xs text-slate-500">El sonido por defecto de las alertas es <code className="rounded bg-slate-900 px-1 py-0.5">/sounds/notification.mp3</code>.</p>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={saveAlert}
                  className="inline-flex items-center justify-center rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-400"
                >
                  Guardar alerta
                </button>
                <button
                  type="button"
                  onClick={cancelAddAlert}
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-white hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-3">
        {sortedAlerts.map((alert) => (
          <div
            key={alert.id}
            className="grid gap-3 rounded-3xl border border-slate-800 bg-slate-950/90 p-4 sm:grid-cols-[1fr_auto]"
          >
            <div>
              <p className="text-sm font-semibold text-white">{alert.message}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">
                {alert.type === "remaining" ? "Quedan" : "Han pasado"} {alert.minutes} minutos
              </p>
            </div>
            <div className="flex min-w-[220px] items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 pr-3">
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={alert.enabled}
                    onChange={(event) => updateAlert(alert.id, { enabled: event.target.checked })}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                  />
                  Activa
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={alert.sound}
                    onChange={(event) => updateAlert(alert.id, { sound: event.target.checked })}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                  />
                  Sonido
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={alert.voice}
                    onChange={(event) => updateAlert(alert.id, { voice: event.target.checked })}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                  />
                  Voz
                </label>
              </div>
              <button
                type="button"
                onClick={() => deleteAlert(alert.id)}
                className="w-10 h-10 rounded-lg bg-rose-500 flex items-center justify-center text-white transition hover:bg-rose-400"
                aria-label="Eliminar alerta"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
