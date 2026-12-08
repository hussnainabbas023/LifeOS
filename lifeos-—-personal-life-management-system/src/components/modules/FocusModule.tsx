import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { formatDateISO } from '../../data/demoData';
import { Button } from '../ui/ThemeComponents';

type AmbientSound = 'off' | 'brown-noise' | 'rain';

export const FocusModule: React.FC = () => {
  const { tasks, focusSessions, focusTimer, setFocusTimer, startFocusTimer } = useLifeOS();
  const [ambient, setAmbient] = useState<AmbientSound>('off');
  const [volume, setVolume] = useState(0.25);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const stopAudio = () => {
    try {
      sourceNodeRef.current?.stop();
    } catch {
      // ignore
    }
    sourceNodeRef.current = null;
  };

  useEffect(() => {
    if (ambient === 'off') {
      stopAudio();
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    stopAudio();

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (ambient === 'brown-noise') {
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.5;
      }
    } else {
      // Soft filtered pink-like rain hiss
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.6;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    sourceNodeRef.current = src;
    gainNodeRef.current = gain;

    return () => {
      stopAudio();
    };
  }, [ambient]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const todayISO = formatDateISO(new Date());
  const todaysMinutes = useMemo(
    () =>
      focusSessions
        .filter((s) => s.mode === 'focus' && s.completedAt.startsWith(todayISO))
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [focusSessions, todayISO]
  );

  const totalFocusMinutes = useMemo(
    () =>
      focusSessions
        .filter((s) => s.mode === 'focus')
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [focusSessions]
  );

  const activeTasks = useMemo(() => tasks.filter((t) => t.status !== 'done'), [tasks]);

  const mins = String(Math.floor(focusTimer.secondsLeft / 60)).padStart(2, '0');
  const secs = String(focusTimer.secondsLeft % 60).padStart(2, '0');

  const totalModeSeconds =
    (focusTimer.mode === 'focus'
      ? focusTimer.focusMinutes
      : focusTimer.mode === 'short-break'
        ? focusTimer.shortBreakMinutes
        : focusTimer.longBreakMinutes) * 60;
  const pct = Math.max(0, Math.min(100, Math.round(((totalModeSeconds - focusTimer.secondsLeft) / Math.max(1, totalModeSeconds)) * 100)));

  const switchMode = (mode: 'focus' | 'short-break' | 'long-break') => {
    const minutes =
      mode === 'focus'
        ? focusTimer.focusMinutes
        : mode === 'short-break'
          ? focusTimer.shortBreakMinutes
          : focusTimer.longBreakMinutes;
    setFocusTimer((prev) => ({
      ...prev,
      mode,
      running: false,
      secondsLeft: minutes * 60,
    }));
  };

  const resetTimer = () => {
    const minutes =
      focusTimer.mode === 'focus'
        ? focusTimer.focusMinutes
        : focusTimer.mode === 'short-break'
          ? focusTimer.shortBreakMinutes
          : focusTimer.longBreakMinutes;
    setFocusTimer((prev) => ({ ...prev, running: false, secondsLeft: minutes * 60 }));
  };

  const timerCard = (
    <div
      className={`lifeos-card flex flex-col items-center justify-center text-center space-y-6 ${
        focusTimer.fullscreen ? 'w-full max-w-xl mx-auto py-12' : 'py-8'
      }`}
    >
      {/* Mode Switcher */}
      <div
        className="inline-flex p-1 rounded-lg"
        style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
      >
        {(
          [
            { id: 'focus', label: 'Focus' },
            { id: 'short-break', label: 'Short Break' },
            { id: 'long-break', label: 'Long Break' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className="px-3.5 py-1.5 text-xs font-medium rounded cursor-pointer"
            style={{
              backgroundColor: focusTimer.mode === m.id ? 'var(--lifeos-card)' : 'transparent',
              color: focusTimer.mode === m.id ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Countdown */}
      <div className="space-y-3 w-full max-w-xs">
        <div className="text-6xl sm:text-7xl font-bold font-mono-tabular tracking-tight">
          {mins}:{secs}
        </div>
        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: 'var(--lifeos-accent)' }}
          />
        </div>
      </div>

      {/* Linked Task Selector */}
      <div className="w-full max-w-sm">
        <select
          value={focusTimer.linkedTaskId ?? ''}
          onChange={(e) =>
            setFocusTimer((prev) => ({ ...prev, linkedTaskId: e.target.value || undefined }))
          }
          aria-label="Link task to focus session"
          className="w-full px-3 py-2 text-xs"
          style={{
            backgroundColor: 'var(--lifeos-bg)',
            border: '1px solid var(--lifeos-border)',
            borderRadius: '6px',
          }}
        >
          <option value="">Focus without linked task</option>
          {activeTasks.map((t) => (
            <option key={t.id} value={t.id}>
              Task: {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          size="lg"
          onClick={() => setFocusTimer((prev) => ({ ...prev, running: !prev.running }))}
        >
          {focusTimer.running ? (
            <>
              <Pause className="w-4 h-4" /> Pause Session
            </>
          ) : (
            <>
              <Play className="w-4 h-4" /> Start Session
            </>
          )}
        </Button>
        <Button variant="secondary" size="lg" onClick={resetTimer}>
          <RotateCcw className="w-4 h-4" /> Reset
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => setFocusTimer((prev) => ({ ...prev, fullscreen: !prev.fullscreen }))}
        >
          {focusTimer.fullscreen ? (
            <>
              <Minimize2 className="w-4 h-4" /> Exit Fullscreen
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4" /> Distraction-Free
            </>
          )}
        </Button>
      </div>

      {/* Custom Durations & Ambient Sound */}
      <div
        className="w-full pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-xs"
        style={{ borderTop: '1px solid var(--lifeos-border)' }}
      >
        <div className="space-y-2">
          <span className="font-semibold block">Custom Durations (min)</span>
          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Focus</span>
              <input
                type="number"
                min={5}
                max={120}
                value={focusTimer.focusMinutes}
                onChange={(e) => {
                  const val = Math.max(5, Math.min(120, Number(e.target.value) || 25));
                  startFocusTimer('focus', val);
                  setFocusTimer((prev) => ({ ...prev, running: false }));
                }}
                className="w-full px-2 py-1.5 font-mono-tabular"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Short</span>
              <input
                type="number"
                min={1}
                max={30}
                value={focusTimer.shortBreakMinutes}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(30, Number(e.target.value) || 5));
                  setFocusTimer((prev) => ({
                    ...prev,
                    shortBreakMinutes: val,
                    secondsLeft: prev.mode === 'short-break' ? val * 60 : prev.secondsLeft,
                  }));
                }}
                className="w-full px-2 py-1.5 font-mono-tabular"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Long</span>
              <input
                type="number"
                min={5}
                max={60}
                value={focusTimer.longBreakMinutes}
                onChange={(e) => {
                  const val = Math.max(5, Math.min(60, Number(e.target.value) || 15));
                  setFocusTimer((prev) => ({
                    ...prev,
                    longBreakMinutes: val,
                    secondsLeft: prev.mode === 'long-break' ? val * 60 : prev.secondsLeft,
                  }));
                }}
                className="w-full px-2 py-1.5 font-mono-tabular"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Ambient Sound (Optional)</span>
            {ambient === 'off' ? (
              <VolumeX className="w-3.5 h-3.5" style={{ color: 'var(--lifeos-muted)' }} />
            ) : (
              <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--lifeos-accent)' }} />
            )}
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'off', label: 'Off' },
                { id: 'brown-noise', label: 'Warm Noise' },
                { id: 'rain', label: 'Soft Rain' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setAmbient(s.id)}
                className="flex-1 px-2 py-1.5 rounded text-xs cursor-pointer"
                style={{
                  backgroundColor: ambient === s.id ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                  color: ambient === s.id ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                  border: '1px solid var(--lifeos-border)',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
          {ambient !== 'off' && (
            <input
              type="range"
              min={0.05}
              max={0.6}
              step={0.05}
              value={volume}
              aria-label="Ambient sound volume"
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-[var(--lifeos-accent)]"
            />
          )}
        </div>
      </div>
    </div>
  );

  if (focusTimer.fullscreen) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-6 overflow-y-auto"
        style={{ backgroundColor: 'var(--lifeos-bg)' }}
      >
        {timerCard}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Focus Mode</h2>
        <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
          {todaysMinutes} minutes focused today · {totalFocusMinutes} total minutes logged
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8">{timerCard}</div>

        <div className="xl:col-span-4 space-y-4">
          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Recent Focus Sessions</h3>
              <Timer className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            </div>
            {focusSessions.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                Complete a focus timer block to see your session history here.
              </p>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto">
                {focusSessions.slice(0, 10).map((s) => (
                  <div
                    key={s.id}
                    className="p-2.5 rounded-md text-xs flex items-start justify-between gap-2"
                    style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold capitalize">{s.mode.replace('-', ' ')}</div>
                      {s.taskTitle && (
                        <div className="truncate mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
                          {s.taskTitle}
                        </div>
                      )}
                      <div className="mt-0.5 font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                        {s.completedAt.slice(0, 10)}
                      </div>
                    </div>
                    <span className="font-semibold font-mono-tabular shrink-0">{s.durationMinutes}m</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
