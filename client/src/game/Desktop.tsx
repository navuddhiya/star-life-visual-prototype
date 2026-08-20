/**
 * The computer, when you sit down at it.
 *
 * Clicking the machine used to drop you straight into Star Check, which asked
 * you to start playing something before telling you what it was. This is the
 * screen in between: what the program is, and whether you want it.
 *
 * It is dressed as an old desktop because the joke is worth the pixels and
 * because it makes the boundary obvious — you are inside a program on a
 * computer in a room, not in another part of Star Life. That framing is what
 * lets a scoring game sit inside an app that has none.
 *
 * BRAND.md caps the palette at three colours and rules out gradients, so the
 * period is carried by *shape* rather than by beige: square corners, a bevel
 * with a light edge and a dark one, a chunky title bar, and monospace type.
 * None of that costs a colour.
 */

import { X } from "lucide-react";

import { allowanceLeft, DAILY_EARN_CAP, POINTS_PER_ENERGY } from "../domain/earned";

export function Desktop({
  earnedToday,
  onPlay,
  onClose,
}: {
  earnedToday: number;
  onPlay: () => void;
  onClose: () => void;
}) {
  const left = allowanceLeft(earnedToday);

  return (
    <div className="sl-desktop" role="dialog" aria-modal="true" aria-label="The computer">
      <div className="sl-win">
        <div className="sl-win-bar">
          <span className="sl-win-title">STARCHECK.EXE</span>
          <span className="sl-win-boxes" aria-hidden="true">
            <i />
            <i />
          </span>
          <button type="button" className="sl-win-close" onClick={onClose} aria-label="Close">
            <X size={12} strokeWidth={3} />
          </button>
        </div>

        <div className="sl-win-body">
          {/* The same wheel that is on the monitor in the room, so the thing on
              screen and the thing you clicked are plainly the same thing. */}
          <svg className="sl-win-icon" viewBox="0 0 48 48" aria-hidden="true">
            <rect x="1" y="1" width="46" height="46" fill="var(--chrome-bg)" stroke="var(--ochre)" strokeWidth="2" />
            <circle cx="24" cy="24" r="15" fill="none" stroke="var(--ochre)" strokeWidth="1.6" />
            <circle cx="24" cy="24" r="6" fill="none" stroke="var(--ochre)" strokeWidth="1.6" />
            {[0, 30, 60, 90, 120, 150].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              return (
                <line
                  key={angle}
                  x1={24 - Math.cos(rad) * 15}
                  y1={24 - Math.sin(rad) * 15}
                  x2={24 + Math.cos(rad) * 15}
                  y2={24 + Math.sin(rad) * 15}
                  stroke="var(--ochre)"
                  strokeWidth="1"
                  opacity="0.75"
                />
              );
            })}
          </svg>

          <div className="sl-win-text">
            <h2 className="sl-win-head">Star Check</h2>
            <p>
              You are shown a person — five things about how they are, in no particular order — and
              four charts. One of the charts is theirs. Pick it.
            </p>
            <p>
              Three lives, and the wrong charts get closer to the right one the longer you last. Every
              answer shows you which line was the Sun, which was the Moon and which was the Rising,
              which is the part that teaches.
            </p>
            {/* What it does and does not do to the rest of the app, said before
                you start rather than discovered afterwards. */}
            <p className="sl-win-aside">
              Every {POINTS_PER_ENERGY} points is a point of energy, up to {DAILY_EARN_CAP} a day —
              about one extra thing you can do. Nothing in here touches Mind, Body or Soul, and the
              score itself is not kept.
              {left === 0
                ? " You have had today's; it will still play, it just stops paying."
                : ` ${left} left today.`}
            </p>

            <p className="sl-win-prompt">Would you like to play?</p>
          </div>
        </div>

        <div className="sl-win-actions">
          <button type="button" className="sl-win-button" onClick={onClose}>
            Not now
          </button>
          <button type="button" className="sl-win-button" data-default="true" onClick={onPlay}>
            Yes, play
          </button>
        </div>
      </div>
    </div>
  );
}
