/**
 * Changing which environment you live in.
 *
 * Opened from any window, which is the one object in the room that is about
 * where you are rather than what you are doing. The six are Human Design's,
 * and the note says so — someone who looks theirs up gets a room that is
 * actually theirs, and someone who picks the one they like the look of is not
 * being told off for it.
 */

import { X } from "lucide-react";

import { ENVIRONMENTS, ENVIRONMENT_KEYS, type EnvironmentKey } from "../scene/environments";

export const ENVIRONMENT_NOTE =
  "These are the six Human Design environments. Yours is on your Human Design chart — under Determination, or Environment. Look it up if you can: the room is meant to be the one that suits you, not the one that looks best.";

export function EnvironmentPicker({
  current,
  onChoose,
  onClose,
}: {
  current: EnvironmentKey;
  onChoose: (key: EnvironmentKey) => void;
  onClose: () => void;
}) {
  return (
    <div className="sl-sheet" role="dialog" aria-modal="true" aria-label="Your environment">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">Out the window</h2>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>

      <div className="sl-sheet-body">
        <p className="sl-transit-note">{ENVIRONMENT_NOTE}</p>

        <div className="sl-envs">
          {ENVIRONMENT_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className="sl-env"
              aria-pressed={current === key}
              onClick={() => onChoose(key)}
            >
              <span className="sl-env-name">{ENVIRONMENTS[key].label}</span>
              <span className="sl-env-blurb">{ENVIRONMENTS[key].blurb}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
