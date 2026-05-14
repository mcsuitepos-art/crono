"use client";

import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import type { PAESAlert } from "../lib/types";

type Props = {
  alerts: PAESAlert[];
  onUpdateAlerts: (updated: PAESAlert[]) => void;
  onTestSound: () => void;
  onTestVoice: () => void;
};

export function AlertEditor({ alerts, onUpdateAlerts, onTestSound, onTestVoice }: Props) {
  const [draftMinutes, setDraftMinutes] = useState(15);
  const [draftType, setDraftType] = useState<PAESAlert["type"]>("remaining");
  const [draftMessage, setDraftMessage] = useState("Quedan 15 minutos");
  const [draftSound, setDraftSound] = useState(true);
  const [draftVoice, setDraftVoice] = useState(true);
  const [isTypeSelectorOpen, setIsTypeSelectorOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState<PAESAlert | null>(null);
  const [messageEdited, setMessageEdited] = useState(false);

  const getDefaultMessage = (type: PAESAlert["type"], minutes: number) => {
    const unit = minutes === 1 ? "minuto" : "minutos";
    return type === "remaining"
      ? `Queda${minutes === 1 ? "" : "n"} ${minutes} ${unit}`
      : `Ha pasado${minutes === 1 ? "" : "n"} ${minutes} ${unit}`;
  };

  const totalAlerts = alerts.length;
  const sortedAlerts = useMemo(
    () => [...alerts].sort((a, b) => a.minutes - b.minutes || a.type.localeCompare(b.type)),
    [alerts],
  );

  const startAddAlert = () => {
    setEditingAlert(null);
    setDraftType("remaining");
    setDraftMinutes(15);
    setDraftMessage(getDefaultMessage("remaining", 15));
    setDraftSound(true);
    setDraftVoice(true);
    setMessageEdited(false);
    setIsModalOpen(true);
  };

  const startEditAlert = (alert: PAESAlert) => {
    setEditingAlert(alert);
    setDraftType(alert.type);
    setDraftMinutes(alert.minutes);
    setDraftMessage(alert.message);
    setDraftSound(alert.sound);
    setDraftVoice(alert.voice);
    setMessageEdited(false);
    setIsModalOpen(true);
  };

  const cancelModal = () => {
    setIsModalOpen(false);
    setEditingAlert(null);
    setDraftType("remaining");
    setDraftMinutes(15);
    setDraftMessage(getDefaultMessage("remaining", 15));
    setDraftSound(true);
    setDraftVoice(true);
    setMessageEdited(false);
  };

  const saveAlert = () => {
    const next = {
      id: editingAlert?.id || crypto.randomUUID(),
      type: draftType,
      minutes: Math.max(1, draftMinutes),
      message: draftMessage.trim() || getDefaultMessage(draftType, Math.max(1, draftMinutes)),
      enabled: editingAlert?.enabled ?? true,
      voice: draftVoice,
      sound: draftSound,
      soundUrl: "/sounds/notification.mp3",
      triggered: editingAlert?.triggered ?? false,
    };
    if (editingAlert) {
      onUpdateAlerts(alerts.map((alert) => (alert.id === editingAlert.id ? next : alert)));
    } else {
      onUpdateAlerts([...alerts, next]);
    }
    cancelModal();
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

  const getAlertSummaryLabel = (alert: PAESAlert) => {
    const unit = alert.minutes === 1 ? "minuto" : "minutos";
    return alert.type === "remaining"
      ? `Queda ${alert.minutes} ${unit}`
      : `Ha pasado ${alert.minutes} ${unit}`;
  };

  return (
    <section className="w-full rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-2xl shadow-black/20 sm:rounded-3xl sm:p-6">
      <div className="mb-4 flex w-full flex-col gap-3 sm:mb-6 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-col items-start gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-white">Alertas automáticas</h3>
              <div className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 border border-white/10 text-slate-400 transition hover:bg-slate-800 hover:text-white">
                <span className="text-sm font-bold">i</span>
                <div className="pointer-events-none absolute left-full top-1/2 z-10 hidden w-72 -translate-y-1/2 rounded-2xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 shadow-xl shadow-black/40 group-hover:block">
                  Atajos rápidos: Space iniciar/pausar, R reiniciar, F pantalla completa.
                </div>
              </div>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">Configura avisos por tiempo transcurrido o restante.</p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onTestSound}
            className="rounded-lg bg-slate-800 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 sm:px-3 sm:py-2"
          >
            Probar sonido
          </button>
          <button
            type="button"
            onClick={onTestVoice}
            className="rounded-lg bg-slate-800 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 sm:px-3 sm:py-2"
          >
            Probar voz
          </button>
          <span className="text-slate-500">|</span>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{totalAlerts} alertas</p>
          <button
            type="button"
            onClick={startAddAlert}
            className="inline-flex h-9 min-w-[3rem] items-center justify-center gap-2 rounded-lg bg-cyan-500 px-3 text-sm font-semibold text-white transition hover:bg-cyan-400 sm:h-10 sm:min-w-[3.25rem] sm:px-4"
          >
            <span className="text-lg leading-none">+</span>
            Agregar
          </button>
        </div>
      </div>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-2xl shadow-black/20 sm:rounded-[2rem] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xl font-semibold text-white">{editingAlert ? "Editar alerta" : "Nueva alerta"}</h4>
                <p className="text-sm text-slate-400">Configura el tipo, minutos y mensaje de la alerta.</p>
              </div>
              <button
                type="button"
                onClick={cancelModal}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label="Cerrar"
              >
                <Icon icon="mdi:close" className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300">Tipo de alerta</label>
                <div className="relative test-selector">
                  <button
                    type="button"
                    onClick={() => setIsTypeSelectorOpen((prev) => !prev)}
                    className="mt-2 w-full flex items-center justify-between rounded-lg border border-slate-700 bg-slate-950/95 px-4 py-1.5 text-left text-white focus:border-cyan-300 focus:ring-2 focus:ring-cyan-500/20"
                  >
                    <span>{draftType === "remaining" ? "Tiempo restante" : "Tiempo transcurrido"}</span>
                    <Icon
                      icon="mdi:chevron-down"
                      className={`h-5 w-5 transition-transform duration-200 ${isTypeSelectorOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isTypeSelectorOpen && (
                    <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/95 py-1 shadow-lg">
                      {[
                        { value: "remaining", label: "Tiempo restante" },
                        { value: "elapsed", label: "Tiempo transcurrido" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            handleDraftTypeChange(option.value as PAESAlert["type"]);
                            setIsTypeSelectorOpen(false);
                          }}
                          className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-slate-800/50 focus:bg-slate-800/50 focus:outline-none"
                        >
                          <span>{option.label}</span>
                          {draftType === option.value ? (
                            <Icon icon="mdi:check" className="h-4 w-4 text-cyan-400" />
                          ) : null}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="space-y-2 text-sm text-slate-300">
                  Minutos
                  <input
                    type="number"
                    min={1}
                    value={draftMinutes}
                    onChange={(event) => handleDraftMinutesChange(Number(event.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/95 px-4 py-1.5 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </label>
              </div>

              <div>
                <label className="space-y-2 text-sm text-slate-300">
                  Mensaje
                  <input
                    type="text"
                    value={draftMessage}
                    onChange={(event) => handleDraftMessageChange(event.target.value)}
                    placeholder="Ej. Quedan 15 minutos"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/95 px-4 py-1.5 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </label>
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

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelModal}
                  className="inline-flex h-9 min-w-[3rem] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-4 text-sm font-semibold text-slate-300 transition hover:border-white hover:text-white sm:h-10 sm:min-w-[3.25rem]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={saveAlert}
                  className="inline-flex h-9 min-w-[3rem] items-center justify-center rounded-lg bg-cyan-500 px-4 text-sm font-semibold text-white transition hover:bg-cyan-400 sm:h-10 sm:min-w-[3.25rem]"
                >
                  {editingAlert ? "Actualizar" : "Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 w-full space-y-3">
        {sortedAlerts.map((alert) => (
          <div
            key={alert.id}
            className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/90 p-3 sm:grid-cols-[1fr_auto] sm:p-4 sm:rounded-3xl"
          >
            <div>
              <p className="text-sm font-semibold text-white">{alert.message}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">
                {getAlertSummaryLabel(alert)}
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
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEditAlert(alert)}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-indigo-500 flex items-center justify-center text-white transition hover:bg-indigo-400"
                  aria-label="Editar alerta"
                >
                  <svg viewBox="0 0 24 24" className="h-4 sm:h-5 w-4 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => deleteAlert(alert.id)}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-rose-500 flex items-center justify-center text-white transition hover:bg-rose-400"
                  aria-label="Eliminar alerta"
                >
                  <svg viewBox="0 0 24 24" className="h-4 sm:h-5 w-4 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
