/**
 * HUD pieces: the resource rail, the wellbeing donuts, the Ketu/Rahu rail,
 * room navigation, and the action card.
 *
 * Colour never carries meaning alone here. The three donuts share one hue and
 * are told apart by icon and label; the mood rail's two poles carry their own
 * glyphs. That is deliberate — the donuts are not three competing series, they
 * are three readings of the same thing.
 */

import { Brain, ChevronLeft, ChevronRight, Dumbbell, Heart, Zap } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { BundleItem, DailyBundle } from "../domain/types";
import { ENERGY_CAP, ENERGY_REGEN_INTERVAL_MS, type GameState } from "../domain/types";
import { describePlacement } from "./placements";
import { ROOMS, ROOM_LABEL, type Room } from "./useGame";

/** A thin ring with the icon as a faint watermark and the value centred. */
function WellbeingDonut({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  const size = 34;
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.max(0, Math.min(100, value)) / 100) * circumference;

  return (
    <div className="sl-donut">
      <svg width={size} height={size} viewBox="0 0 34 34" role="img" aria-label={`${label} ${Math.round(value)} of 100`}>
        <circle cx="17" cy="17" r={radius} fill="none" stroke="var(--wellbeing-track)" strokeWidth="3" />
        <circle
          cx="17"
          cy="17"
          r={radius}
          fill="none"
          stroke="var(--wellbeing)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          transform="rotate(-90 17 17)"
        />
        <g opacity="0.22" transform="translate(11 11)" color="var(--ink)">
          {icon}
        </g>
        <text
          x="17"
          y="17"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink)"
          fontFamily="var(--font-display)"
          fontSize="12"
        >
          {Math.round(value)}
        </text>
      </svg>
      <span className="sl-donut-label">{label}</span>
    </div>
  );
}

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ResourceRail({ state, onOpenPanel }: { state: GameState; onOpenPanel: () => void }) {
  const [now, setNow] = useState(() => Date.now());

  // The countdown is the only thing in the shell that needs a tick.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const full = state.energy >= ENERGY_CAP;
  const untilNext = state.lastEnergyAt + ENERGY_REGEN_INTERVAL_MS - now;

  return (
    <>
      {/* Two floating capsules rather than one edge-to-edge rail. The reference
          keeps the scene full-bleed and lets chrome sit on it as islands; a
          full-width bar with a border reads as a document header instead. */}
      <header className="sl-capsule sl-capsule-left">
        <button type="button" className="sl-mark" onClick={onOpenPanel} aria-label="Your details">
          ✦
        </button>

        <div className="sl-energy">
          {/* Discrete blocks, not a continuous fill. The cap is eleven, which is
              countable at a glance — a bar hides the number you actually need. */}
          <div className="sl-blocks" role="img" aria-label={`Energy ${state.energy} of ${ENERGY_CAP}`}>
            {Array.from({ length: ENERGY_CAP }, (_, index) => (
              <span key={index} data-filled={index < state.energy} />
            ))}
          </div>
          <span className="sl-value">
            {state.energy}
            <span className="sl-value-cap">/{ENERGY_CAP}</span>
          </span>
          <span className="sl-countdown">{full ? "full" : formatCountdown(untilNext)}</span>
        </div>
      </header>

      <div className="sl-capsule sl-capsule-right">
        <WellbeingDonut label="Mind" value={state.mind} icon={<Brain size={12} />} />
        <WellbeingDonut label="Body" value={state.body} icon={<Dumbbell size={12} />} />
        <WellbeingDonut label="Soul" value={state.soul} icon={<Heart size={12} />} />
      </div>
    </>
  );
}

/**
 * Ketu to Rahu. A bipolar scale, so it fills outward from a marked centre
 * rather than left-to-right — a meter would imply Ketu is simply "less".
 */
export function MoodRail({ mood }: { mood: number }) {
  const magnitude = Math.min(50, (Math.abs(mood) / 100) * 50);
  const positive = mood >= 0;

  return (
    <div className="sl-mood" role="img" aria-label={`${Math.round(mood)} on a scale from Ketu at minus 100 to Rahu at plus 100`}>
      {/* The glyph never travels alone. A marker that needs prior knowledge
          teaches nobody, and teaching is half of what this app is for. */}
      <span className="sl-mood-pole" style={{ color: "var(--ketu)" }}>
        <span aria-hidden="true">☋</span> Ketu
      </span>
      <div className="sl-mood-track">
        <div
          className="sl-mood-fill"
          style={{
            left: positive ? "50%" : `${50 - magnitude}%`,
            width: `${magnitude}%`,
            background: positive ? "var(--rahu)" : "var(--ketu)",
          }}
        />
        <div className="sl-mood-mid" />
      </div>
      <span className="sl-mood-pole" style={{ color: "var(--rahu)" }}>
        Rahu <span aria-hidden="true">☊</span>
      </span>
    </div>
  );
}

export function RoomNavigator({ room, onChange }: { room: Room; onChange: (room: Room) => void }) {
  const index = ROOMS.indexOf(room);
  return (
    <>
      <button
        type="button"
        className="sl-nav sl-nav-prev"
        disabled={index === 0}
        onClick={() => onChange(ROOMS[index - 1]!)}
        aria-label={index === 0 ? "No room to the left" : `Go to ${ROOM_LABEL[ROOMS[index - 1]!]}`}
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        className="sl-nav sl-nav-next"
        disabled={index === ROOMS.length - 1}
        onClick={() => onChange(ROOMS[index + 1]!)}
        aria-label={index === ROOMS.length - 1 ? "No room to the right" : `Go to ${ROOM_LABEL[ROOMS[index + 1]!]}`}
      >
        <ChevronRight size={22} />
      </button>
    </>
  );
}

export interface ActionCardProps {
  item: BundleItem;
  energy: number;
  refusal: string | null;
  onPerform: () => void;
  onClose: () => void;
}

/**
 * A word bubble on the furniture, the way the reference game did it: the
 * action is attached to the object it happens at, tapped directly, with its
 * energy cost on it. The reading sits behind the question mark, on hover or
 * tap — which is how the product owner described it from the start.
 */
export function ActionBubble({
  item,
  energy,
  refusal,
  anchor,
  onPerform,
  onClose,
}: ActionCardProps & { anchor: { left: string; top: string } }) {
  const [whyOpen, setWhyOpen] = useState(false);
  const { action } = item;
  const done = item.completedAt !== null;
  const affordable = energy >= action.energyCost;
  const placement = describePlacement(action.placementCategory, action.placementValue);
  const bubble = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bubble.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, action.id]);

  return (
    <div
      className="sl-bubble"
      ref={bubble}
      tabIndex={-1}
      style={anchor}
      aria-label={`${action.title}, ${action.energyCost} energy`}
    >
      <div className="sl-bubble-head">
        <span className="sl-bubble-title">{action.title}</span>
        <button
          type="button"
          className="sl-why-mark"
          aria-expanded={whyOpen}
          aria-label={`Why this? ${placement.word} ${placement.detail}`}
          onClick={() => setWhyOpen((open) => !open)}
          onMouseEnter={() => setWhyOpen(true)}
          onMouseLeave={() => setWhyOpen(false)}
        >
          ?
        </button>
      </div>

      {whyOpen && (
        <div className="sl-why-tip" role="tooltip">
          <span className="sl-why-placement">
            <span aria-hidden="true">{placement.glyph}</span> {placement.word} {placement.detail}
          </span>
          <span className="sl-why-text">{action.why}</span>
        </div>
      )}

      <div className="sl-bubble-foot">
        <span className="sl-bolt" aria-label={`${action.energyCost} energy`}>
          <Zap size={13} strokeWidth={2.5} aria-hidden="true" />
          {action.energyCost}
        </span>
        <button type="button" className="sl-do" onClick={onPerform} disabled={done || !affordable}>
          {done ? "Done" : "Do it"}
        </button>
      </div>

      {!done && !affordable && <p className="sl-refusal">Not enough energy yet.</p>}
      {refusal && <p className="sl-refusal">{refusal}</p>}

      <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
        ✕
      </button>
    </div>
  );
}

/**
 * The placements behind today's actions, held on screen.
 *
 * Chart literacy is a co-equal goal with self-care, and it comes from seeing
 * the same handful of placements repeatedly next to what they produce — not
 * from a lesson. This strip is the cheapest possible version of that.
 */
export function ChartStrip({ bundle }: { bundle: DailyBundle | null }) {
  if (!bundle || bundle.items.length === 0) return null;

  const seen = new Map<string, ReturnType<typeof describePlacement>>();
  for (const { action } of bundle.items) {
    const key = `${action.placementCategory}:${action.placementValue}`;
    if (!seen.has(key)) seen.set(key, describePlacement(action.placementCategory, action.placementValue));
  }

  return (
    <div className="sl-chart-strip">
      <span className="sl-strip-label">Today, from</span>
      {[...seen.values()].map((placement) => (
        <span className="sl-chip" key={`${placement.word}${placement.detail}`}>
          <span aria-hidden="true">{placement.glyph}</span>
          <span>
            {placement.word} {placement.detail}
          </span>
        </span>
      ))}
    </div>
  );
}
