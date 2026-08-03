/**
 * Star Life — full-screen landscape mobile game shell.
 * The HUD overlays the separate 1920×1080-equivalent local room scenes;
 * it never reserves or crops playable scene area.
 */
import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun, Zap } from 'lucide-react';
import { ENVIRONMENTS, ENVIRONMENT_THEMES, ROOM_LABELS, ROOM_ORDER, RoomRenderer, type Environment, type Room } from '../components/RoomRenderer';

const STAT_VALUES = [
  { label: 'Mind', glyph: '◌', value: 75 },
  { label: 'Body', glyph: '◐', value: 60 },
  { label: 'Soul', glyph: '♡', value: 85 },
];

export default function Home() {
  const [environment, setEnvironment] = useState<Environment>('Caves');
  const [room, setRoom] = useState<Room>('hobby');
  const [isNight, setIsNight] = useState(false);
  const [energy] = useState(8);
  const currentIndex = ROOM_ORDER.indexOf(room);
  const theme = ENVIRONMENT_THEMES[environment];
  const nextRecharge = useMemo(() => '1:42:08', []);

  const moveRoom = (delta: -1 | 1) => {
    const target = currentIndex + delta;
    if (target >= 0 && target < ROOM_ORDER.length) setRoom(ROOM_ORDER[target]);
  };

  return (
    <main className="fixed inset-0 isolate overflow-hidden bg-black text-white" aria-label="Star Life visual room prototype">
      <RoomRenderer environment={environment} isNight={isNight} currentRoom={room} />

      {/* HUD is intentionally overlaid so the playable room fills the whole screen. */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-3 sm:p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-2 shadow-lg backdrop-blur-md" style={{ backgroundColor: `${theme.ink}D9`, borderColor: theme.chrome, color: theme.chrome }}>
          <Zap size={17} strokeWidth={2.4} />
          <div className="h-2 w-24 overflow-hidden rounded-full" style={{ backgroundColor: `${theme.chrome}55` }}>
            <div className="h-full rounded-full" style={{ width: `${(energy / 11) * 100}%`, backgroundColor: theme.chrome }} />
          </div>
          <span className="text-sm font-black tabular-nums" style={{ color: theme.ink }}>{energy}/11</span>
          <span className="hidden text-[10px] font-semibold sm:inline" style={{ color: `${theme.ink}B8` }}>+1 in {nextRecharge}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="environment-select">Environment</label>
          <select
            id="environment-select"
            value={environment}
            onChange={(event) => setEnvironment(event.target.value as Environment)}
            className="rounded-full border px-4 py-2 text-sm font-bold shadow-lg outline-none backdrop-blur-md"
            style={{ backgroundColor: `${theme.ink}D9`, borderColor: theme.chrome, color: theme.ink }}
          >
            {ENVIRONMENTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button
            type="button"
            aria-label={isNight ? 'Switch to daytime' : 'Switch to nighttime'}
            onClick={() => setIsNight((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-full border shadow-lg transition-transform active:scale-95"
            style={{ backgroundColor: `${theme.ink}D9`, borderColor: theme.chrome, color: theme.chrome }}
          >
            {isNight ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      <div className="pointer-events-none absolute inset-x-0 top-16 z-10 text-center sm:top-20">
        <span className="rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-sm" style={{ backgroundColor: `${theme.ink}B8`, borderColor: `${theme.chrome}BB`, color: theme.ink }}>
          {ROOM_LABELS[room]}
        </span>
      </div>

      <nav className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between px-3 sm:px-5" aria-label="Room navigation">
        <button
          type="button"
          aria-label="Previous room"
          disabled={currentIndex === 0}
          onClick={() => moveRoom(-1)}
          className="pointer-events-auto grid h-12 w-12 place-items-center rounded-full border shadow-xl transition enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-25"
          style={{ backgroundColor: `${theme.ink}D9`, borderColor: theme.chrome, color: theme.chrome }}
        >
          <ChevronLeft size={31} strokeWidth={2.8} />
        </button>
        <button
          type="button"
          aria-label="Next room"
          disabled={currentIndex === ROOM_ORDER.length - 1}
          onClick={() => moveRoom(1)}
          className="pointer-events-auto grid h-12 w-12 place-items-center rounded-full border shadow-xl transition enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-25"
          style={{ backgroundColor: `${theme.ink}D9`, borderColor: theme.chrome, color: theme.chrome }}
        >
          <ChevronRight size={31} strokeWidth={2.8} />
        </button>
      </nav>

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto flex gap-2 rounded-2xl border p-2 shadow-lg backdrop-blur-md" style={{ backgroundColor: `${theme.ink}D9`, borderColor: `${theme.chrome}BB` }}>
          {STAT_VALUES.map((stat) => (
            <div key={stat.label} className="flex items-center gap-1.5 rounded-xl px-2 py-1" style={{ color: theme.ink }}>
              <span className="text-lg" style={{ color: theme.chrome }}>{stat.glyph}</span>
              <span className="hidden text-[10px] font-bold sm:inline">{stat.label}</span>
              <span className="text-xs font-black tabular-nums">{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-2 shadow-lg backdrop-blur-md" style={{ backgroundColor: `${theme.ink}D9`, borderColor: `${theme.chrome}BB`, color: theme.ink }} aria-label="Ketu to Rahu alignment">
          <span className="text-base" style={{ color: theme.chrome }}>☋</span>
          <div className="h-2 w-28 overflow-hidden rounded-full" style={{ backgroundColor: `${theme.chrome}40` }}>
            <div className="ml-auto h-full w-[62%] rounded-full" style={{ backgroundColor: theme.chrome }} />
          </div>
          <span className="text-base" style={{ color: theme.chrome }}>☊</span>
        </div>
      </footer>
    </main>
  );
}

