/**
 * Onboarding.
 *
 * Eight placements and a name. No birth date, time or location is asked for,
 * because whole-sign houses mean every house-based category is arithmetic on
 * the ascendant — so the app can be fully personal without ever holding
 * birth data. See `client/src/domain/chart.ts`.
 *
 * The defaults are Aries throughout rather than a real chart: a pre-filled
 * stranger's placements would be worse than an obvious blank.
 */

import { useState } from "react";

import { ZODIAC_SIGNS, type ZodiacSign } from "../content/types";
import type { ChartInput } from "../domain/chart";
import { ENVIRONMENTS, ENVIRONMENT_KEYS, type EnvironmentKey } from "../scene/environments";
import { SYSTEM_NOTE } from "./placements";
import type { NewPlayer } from "./useGame";

/**
 * Each field carries its glyph and its word, so the notation is being taught
 * from the first screen. The hints describe what the placement *does*, never
 * what it makes you — BRAND.md rules out trait statements.
 */
const PLACEMENTS: Array<{ key: keyof ChartInput; glyph: string; label: string; hint: string }> = [
  { key: "rising", glyph: "AC", label: "Rising", hint: "how you come across before you speak" },
  { key: "moon", glyph: "☽", label: "Moon", hint: "what settles you when the day is hard" },
  { key: "mercury", glyph: "☿", label: "Mercury", hint: "how you turn things over" },
  { key: "venus", glyph: "♀", label: "Venus", hint: "what you reach for and keep" },
  { key: "mars", glyph: "♂", label: "Mars", hint: "where your energy goes first" },
  { key: "jupiter", glyph: "♃", label: "Jupiter", hint: "where things come easily" },
  { key: "saturn", glyph: "♄", label: "Saturn", hint: "where you hold a line" },
  { key: "neptune", glyph: "♆", label: "Neptune", hint: "where the edges blur" },
];

const EMPTY_CHART: ChartInput = {
  rising: "Aries",
  moon: "Aries",
  mercury: "Aries",
  venus: "Aries",
  mars: "Aries",
  jupiter: "Aries",
  saturn: "Aries",
  neptune: "Aries",
};

export function Onboarding({ onStart }: { onStart: (player: NewPlayer) => void }) {
  const [displayName, setDisplayName] = useState("");
  const [chart, setChart] = useState<ChartInput>(EMPTY_CHART);
  const [environment, setEnvironment] = useState<EnvironmentKey>("caves");

  return (
    <div className="sl-root">
      <div className="sl-onboarding">
        <h1>Star Life</h1>
        <p>
          Your chart, turned into a few small things to do each day. Tell it where your planets sit.
          No birth details, and nothing leaves this device.
        </p>
        <p className="sl-system-note">{SYSTEM_NOTE}</p>

        <div className="sl-field" style={{ maxWidth: 300 }}>
          <label htmlFor="sl-name">What should we call you?</label>
          <input
            id="sl-name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Your name"
            autoComplete="off"
          />
        </div>

        <p className="sl-section-label">Your placements</p>
        <div className="sl-fields">
          {PLACEMENTS.map(({ key, glyph, label, hint }) => (
            <div className="sl-field" key={key}>
              <label htmlFor={`sl-${key}`}>
                <span className="sl-field-glyph" aria-hidden="true">
                  {glyph}
                </span>
                {label}
                <span className="sl-field-hint">{hint}</span>
              </label>
              <select
                id={`sl-${key}`}
                value={chart[key]}
                onChange={(event) =>
                  setChart((current) => ({ ...current, [key]: event.target.value as ZodiacSign }))
                }
              >
                {ZODIAC_SIGNS.map((sign) => (
                  <option key={sign} value={sign}>
                    {sign}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <p className="sl-section-label">Choose your environment</p>
        <div className="sl-envs">
          {ENVIRONMENT_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className="sl-env"
              aria-pressed={environment === key}
              onClick={() => setEnvironment(key)}
            >
              <span className="sl-env-name">{ENVIRONMENTS[key].label}</span>
              <span className="sl-env-blurb">{ENVIRONMENTS[key].blurb}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="sl-begin"
          onClick={() => onStart({ displayName: displayName.trim() || "You", chart, environment })}
        >
          Begin
        </button>
      </div>
    </div>
  );
}
