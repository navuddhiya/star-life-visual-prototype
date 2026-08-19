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

import { Brain, Dumbbell, Heart, Moon } from "lucide-react";

import type { DayClose } from "../domain/dayclose";
import { confidence } from "../domain/learning";

const STAT_ICON = {
  mind: <Brain size={13} aria-hidden="true" />,
  body: <Dumbbell size={13} aria-hidden="true" />,
  soul: <Heart size={13} aria-hidden="true" />,
};

export function DayCloseSheet({ close, onClose }: { close: DayClose; onClose: () => void }) {
  return (
    <div className="sl-sheet sl-sheet-narrow" role="dialog" aria-modal="true" aria-label="The end of the day">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">
          <Moon size={15} aria-hidden="true" /> Goodnight
        </h2>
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

        {/* Where the three ended up. Numbers, not a verdict on them. */}
        <div className="sl-day-stats">
          {(["mind", "body", "soul"] as const).map((stat) => (
            <div key={stat} className="sl-day-stat" data-strongest={close.strongest === stat}>
              {STAT_ICON[stat]}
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
