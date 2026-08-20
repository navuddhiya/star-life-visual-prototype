/**
 * The end of a day.
 *
 * Shown once, when she goes to bed. It says what today was, where the three
 * readings ended up, one thing the record has noticed about you, and what the
 * sky is doing next.
 *
 * What it deliberately does not do is score anything. There is no total, no
 * streak, no "you beat yesterday" — AGENTS.md rules all of that out, and it
 * would be the wrong shape regardless: the point of a day closing is that it is
 * over, not that it was marked.
 */

import { useEffect } from "react";
import { Moon, X } from "lucide-react";

import type { DayClose } from "../domain/dayclose";
import { confidence } from "../domain/learning";

export function DayCloseSheet({ close, onClose }: { close: DayClose; onClose: () => void }) {
  // Escape closes it, like every other sheet. It had one button and no other
  // way out, which is a trap however short the panel is.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="sl-sheet sl-sheet-narrow" role="dialog" aria-modal="true" aria-label="The end of the day">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">
          <Moon size={15} aria-hidden="true" /> Goodnight
        </h2>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>

      <div className="sl-sheet-body">
        <p className="sl-day-summary">{close.summary}</p>

        {close.did.length > 0 && (
          <ul className="sl-day-did">
            {close.did.map((entry) => (
              <li key={entry.family}>{entry.line}</li>
            ))}
          </ul>
        )}

        {/* Where the three ended up. Numbers, not a verdict on them.
            No icon: the word is right underneath it, and two things naming the
            same stat is one thing too many — see the note on the donuts. */}
        <div className="sl-day-stats">
          {(["mind", "body", "soul"] as const).map((stat) => (
            <div key={stat} className="sl-day-stat" data-strongest={close.strongest === stat}>
              <span className="sl-day-stat-value">{close[stat]}</span>
              <span className="sl-day-stat-label">{stat}</span>
            </div>
          ))}
        </div>

        {/* Your own record, which is a better argument than any doctrine the
            app can quote at you. At most one, and only when there are grounds
            — see `domain/learning.ts`. */}
        {close.learned && (
          <div className="sl-day-learned">
            <span className="sl-day-learned-mark" aria-hidden="true">
              ✦
            </span>
            <p className="sl-day-learned-line">{close.learned.sentence}</p>
            <p className="sl-day-learned-note">{confidence(close.learned)}</p>
          </div>
        )}

        {close.ahead && <p className="sl-day-ahead">{close.ahead}</p>}

        <div className="sl-transit-actions">
          <button type="button" className="sl-do" onClick={onClose}>
            Sleep
          </button>
        </div>
      </div>
    </div>
  );
}
