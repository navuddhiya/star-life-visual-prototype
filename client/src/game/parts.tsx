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

import { budgetFor, dayBudget, describeBudget } from "../domain/budget";
import type { NodalAxis } from "../domain/nodes";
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

export function ResourceRail({
  state,
  bundles,
  today,
  onOpenPanel,
}: {
  state: GameState;
  /** Every room's bundle, so the rail can say what the energy buys. */
  bundles: Partial<Record<string, DailyBundle>>;
  today: string;
  onOpenPanel: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());

  // The countdown is the only thing in the shell that needs a tick.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const full = state.energy >= ENERGY_CAP;
  const untilNext = state.lastEnergyAt + ENERGY_REGEN_INTERVAL_MS - now;
  // Across every room, not just this one: the choice being made is which of
  // today's seventeen things to spend twenty-two energy on, and that choice
  // spans the whole flat.
  const budget = dayBudget(bundles, state.energy, today);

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
          <span className="sl-countdown">
            {full ? "full" : formatCountdown(untilNext)}
            {/* The number on its own never said what it was for. */}
            {budget.offered > 0 && (
              <span className="sl-countdown-budget">{describeBudget(budget)}</span>
            )}
          </span>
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
 * Ketu to Rahu.
 *
 * A bipolar scale, so it fills outward from a marked centre rather than
 * left-to-right — a meter would imply Ketu is simply "less".
 *
 * It reads what you have been *doing* rather than how the stats averaged out,
 * so it is worth saying so: the band under the track names where you are, and
 * tapping it says which houses your nodes sit in and what that means. A rail
 * with two glyphs on it and no explanation teaches nobody, and teaching is
 * half of what this app is for.
 */
export function NodalRail({
  value,
  axis,
  reading,
}: {
  value: number;
  axis: NodalAxis | null;
  reading: string;
}) {
  const [open, setOpen] = useState(false);
  const magnitude = Math.min(50, (Math.abs(value) / 100) * 50);
  const positive = value >= 0;

  return (
    <div className="sl-mood-wrap">
      <button
        type="button"
        className="sl-mood"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={`${reading}. ${Math.round(value)} on a scale from Ketu at minus 100 to Rahu at plus 100. Tap to explain.`}
      >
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
          {/* The head of the fill, so a small value still has something to
              look at and the eye has somewhere to land. */}
          <div
            className="sl-mood-head"
            style={{
              left: `${50 + (positive ? magnitude : -magnitude)}%`,
              background: positive ? "var(--rahu)" : "var(--ketu)",
            }}
          />
        </div>
        <span className="sl-mood-pole" style={{ color: "var(--rahu)" }}>
          Rahu <span aria-hidden="true">☊</span>
        </span>
      </button>

      <span className="sl-mood-reading">{reading}</span>

      {open && (
        <div className="sl-mood-note" role="note">
          {axis ? (
            <>
              <p>
                <span aria-hidden="true">☊</span> <strong>Rahu in {axis.rahuSign}</strong> — your{" "}
                {axis.rahuHouse} house. What you are being pulled towards, and have not done much of.
              </p>
              <p>
                <span aria-hidden="true">☋</span> <strong>Ketu in {axis.ketuSign}</strong> — your{" "}
                {axis.ketuHouse} house. What you already know how to do.
              </p>
              <p className="sl-mood-note-foot">
                The rail moves with the actions you take, towards whichever node their house sits
                nearer. Neither end is the good one — it eases back to the middle over a few days.
              </p>
            </>
          ) : (
            <p>
              Add your north node in your details and this rail starts tracking which way your days
              are leaning.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function RoomNavigator({
  room,
  towards,
  onChange,
}: {
  room: Room;
  /** The way to a room that would help, if there is one worth pointing at. */
  towards?: "prev" | "next" | null;
  onChange: (room: Room) => void;
}) {
  const index = ROOMS.indexOf(room);
  return (
    <>
      <button
        type="button"
        className="sl-nav sl-nav-prev"
        data-wanted={towards === "prev"}
        disabled={index === 0}
        onClick={() => onChange(ROOMS[index - 1]!)}
        aria-label={index === 0 ? "No room to the left" : `Go to ${ROOM_LABEL[ROOMS[index - 1]!]}`}
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        className="sl-nav sl-nav-next"
        data-wanted={towards === "next"}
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
  items: BundleItem[];
  stationName: string;
  energy: number;
  refusal: string | null;
  onPerform: (actionId: string) => void;
  onClose: () => void;
}

/** One action inside the bubble: its name, its reading, its cost, its button. */
function ActionRow({
  item,
  energy,
  onPerform,
}: {
  item: BundleItem;
  energy: number;
  onPerform: (actionId: string) => void;
}) {
  const [whyOpen, setWhyOpen] = useState(false);
  const { action } = item;
  const done = item.completedAt !== null;
  const affordable = energy >= action.energyCost;
  const placement = describePlacement(action.placementCategory, action.placementValue);

  return (
    <li className="sl-action" data-done={done} data-why={whyOpen}>
      <div className="sl-action-line">
        <span className="sl-action-title">{action.title}</span>

        <span className="sl-why">
          <button
            type="button"
            className="sl-why-mark"
            aria-expanded={whyOpen}
            aria-label={`Why this? ${placement.word} ${placement.detail}`}
            onClick={() => setWhyOpen((open) => !open)}
          >
            ?
          </button>
        </span>
        <span className="sl-bolt">
          <Zap size={12} strokeWidth={2.5} aria-hidden="true" />
          {action.energyCost}
        </span>
        <button
          type="button"
          className="sl-do"
          onClick={() => onPerform(action.id)}
          disabled={done || !affordable}
        >
          {done ? "Done" : "Do it"}
        </button>
      </div>

      {/* The reading opens inside its own tile, in the flow.
          It spent a long time absolutely positioned, to stop it resizing a
          small floating bubble and shunting the rows below. That bubble is now
          a side panel that scrolls, and `overflow-y: auto` clips both axes — so
          a tooltip hanging outside the tile could never be seen, whatever it
          was anchored to. In flow it cannot be clipped, and the panel simply
          gets taller. */}
      {whyOpen && (
        <div className="sl-why-tip">
          <span className="sl-why-placement">
            <span aria-hidden="true">{placement.glyph}</span> {placement.word} {placement.detail}
          </span>
          <span className="sl-why-text">{action.why}</span>
        </div>
      )}

      {!done && !affordable && <p className="sl-refusal">Not enough energy yet.</p>}
    </li>
  );
}

/**
 * A word bubble on the furniture, the way the reference game did it: actions
 * attached to the object they happen at, tapped directly, with their energy
 * cost on them. The reading sits behind each question mark, on hover or tap.
 *
 * Every action at the station is listed. Several share one — the Bedroom puts
 * most of its actions on the bed — and showing only the first made a room of
 * six look like a room of one.
 */
export function ActionBubble({
  items,
  stationName,
  energy,
  refusal,
  anchor,
  onPerform,
  onClose,
}: ActionCardProps & { anchor: { side: "left" | "right"; panelY: number } }) {
  const bubble = useRef<HTMLDivElement>(null);
  const key = items.map((i) => i.action.id).join();

  useEffect(() => {
    bubble.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, key]);

  const remaining = items.filter((i) => i.completedAt === null).length;
  const budget = budgetFor(items, energy);

  return (
    <div
      className="sl-bubble"
      data-side={anchor.side}
      ref={bubble}
      tabIndex={-1}
      style={{ ["--panel-y" as string]: `${anchor.panelY}%` }}
      aria-label={`${stationName}, ${items.length} action${items.length === 1 ? "" : "s"}`}
    >
      <div className="sl-bubble-head">
        <span className="sl-bubble-station">{stationName}</span>
        {items.length > 1 && (
          <span className="sl-bubble-count">
            {remaining} of {items.length} left
          </span>
        )}
      </div>

      {/* What the energy will actually buy. The scarcity that makes choosing
          matter was always there and was nowhere on screen — the player saw a
          list and a number with nothing connecting them, so running out read as
          an arbitrary refusal rather than as a budget they had spent. */}
      {budget.offered > 0 && (
        <p className="sl-budget" data-tight={budget.affordable < budget.offered}>
          <Zap size={11} strokeWidth={2.5} aria-hidden="true" />
          {describeBudget(budget)}
        </p>
      )}

      <ul className="sl-actions">
        {items.map((item) => (
          <ActionRow key={item.action.id} item={item} energy={energy} onPerform={onPerform} />
        ))}
      </ul>

      {refusal && <p className="sl-refusal">{refusal}</p>}

      <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
        ✕
      </button>
    </div>
  );
}
