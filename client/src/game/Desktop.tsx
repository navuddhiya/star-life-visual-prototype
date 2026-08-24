/**
 * The computer, when you sit down at it.
 *
 * A launcher rather than a single program, because there is now more than one
 * thing on the machine: Star Check, the goal tracker, and — visibly present and
 * visibly not working yet — the socials.
 *
 * It is dressed as an old desktop because the joke is worth the pixels and
 * because it makes the boundary obvious: you are inside a program on a computer
 * in a room, not in another part of Star Life. That framing is what lets a
 * scoring game sit inside an app that has none.
 *
 * BRAND.md caps the palette at three colours and rules out gradients, so the
 * period is carried by *shape* rather than by beige: square corners, a bevel
 * with a light edge and a dark one, a chunky title bar, and monospace type.
 * None of that costs a colour.
 */

import { X } from "lucide-react";

import { allowanceLeft, DAILY_EARN_CAP, POINTS_PER_ENERGY } from "../domain/earned";

export type Program = "starcheck" | "goals" | "socials";

/** The chart wheel, which is also on the monitor in the room. */
function Wheel({ spokes = 6 }: { spokes?: number }) {
  return (
    <>
      <circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="24" cy="24" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {Array.from({ length: spokes }, (_, i) => (i * 180) / spokes).map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <line
            key={angle}
            x1={24 - Math.cos(rad) * 15}
            y1={24 - Math.sin(rad) * 15}
            x2={24 + Math.cos(rad) * 15}
            y2={24 + Math.sin(rad) * 15}
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.75"
          />
        );
      })}
    </>
  );
}

/** A ticked list, for the goal tracker. */
function Checklist() {
  return (
    <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
      {[14, 24, 34].map((y, index) => (
        <g key={y}>
          <rect x="10" y={y - 4} width="8" height="8" />
          {index < 2 && <path d={`M11.5 ${y} l2 2 l3.5 -4.5`} strokeWidth="1.8" />}
          <line x1="23" y1={y} x2="38" y2={y} opacity="0.75" />
        </g>
      ))}
    </g>
  );
}

/** Two figures, for the socials. */
function People() {
  return (
    <g stroke="currentColor" strokeWidth="1.6" fill="none">
      <circle cx="18" cy="18" r="5" />
      <path d="M9 34c0-5 4-8 9-8s9 3 9 8" />
      <circle cx="32" cy="21" r="4" />
      <path d="M25 34c0-4 3-6 7-6s7 2 7 6" opacity="0.7" />
    </g>
  );
}

const ICON: Record<Program, () => React.ReactElement> = {
  starcheck: () => <Wheel />,
  goals: Checklist,
  socials: People,
};

const NAME: Record<Program, string> = {
  starcheck: "STARCHECK.EXE",
  goals: "GOALS.EXE",
  socials: "SOCIALS.EXE",
};

const BLURB: Record<Program, string> = {
  starcheck: "Read a person, pick their chart.",
  goals: "Set something the sky is asking for.",
  socials: "See what your friends have finished.",
};

function Icon({
  program,
  disabled,
  onOpen,
}: {
  program: Program;
  disabled?: boolean;
  onOpen: () => void;
}) {
  const Glyph = ICON[program];
  return (
    <button
      type="button"
      className="sl-win-app"
      disabled={disabled}
      onClick={onOpen}
      aria-label={disabled ? `${NAME[program]} — not installed yet` : NAME[program]}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="1" y="1" width="46" height="46" fill="var(--chrome-bg)" stroke="currentColor" strokeWidth="2" />
        <Glyph />
      </svg>
      <span className="sl-win-app-name">{NAME[program]}</span>
      <span className="sl-win-app-blurb">{BLURB[program]}</span>
      {disabled && <span className="sl-win-app-soon">Coming soon</span>}
    </button>
  );
}

export function Desktop({
  earnedToday,
  onOpen,
  onClose,
}: {
  earnedToday: number;
  onOpen: (program: Program) => void;
  onClose: () => void;
}) {
  const left = allowanceLeft(earnedToday);

  return (
    <div className="sl-desktop" role="dialog" aria-modal="true" aria-label="The computer">
      <div className="sl-win">
        <div className="sl-win-bar">
          <span className="sl-win-title">C:\STARLIFE</span>
          <span className="sl-win-boxes" aria-hidden="true">
            <i />
            <i />
          </span>
          <button type="button" className="sl-win-close" onClick={onClose} aria-label="Close">
            <X size={12} strokeWidth={3} />
          </button>
        </div>

        <div className="sl-win-apps">
          <Icon program="starcheck" onOpen={() => onOpen("starcheck")} />
          <Icon program="goals" onOpen={() => onOpen("goals")} />
          {/* Present and plainly not working. Hiding it would mean nobody knows
              it is coming; a live-looking button that does nothing is worse. */}
          <Icon program="socials" disabled onOpen={() => undefined} />
        </div>

        <div className="sl-win-status">
          <p>
            Star Check pays {POINTS_PER_ENERGY} points a point of energy, up to {DAILY_EARN_CAP} a day.
            {left === 0 ? " You have had today's." : ` ${left} left today.`}
          </p>
          <p>
            Socials will show you when a friend finishes a goal, and whatever they wrote about it —
            unless they marked it private. You can mark yours private now; the switch is on every
            note.
          </p>
        </div>
      </div>
    </div>
  );
}
