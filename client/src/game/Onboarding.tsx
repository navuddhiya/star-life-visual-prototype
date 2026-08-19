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
import { Sparkles } from "lucide-react";

import { ZODIAC_SIGNS, type ZodiacSign } from "../content/types";
import { AstrologerForm } from "./AstrologerForm";
import { PRESENTATIONS, type Presentation } from "../domain/appearance";
import type { ChartInput } from "../domain/chart";
import { ENVIRONMENTS, ENVIRONMENT_KEYS, type EnvironmentKey } from "../scene/environments";
import { ENVIRONMENT_NOTE } from "./EnvironmentPicker";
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
  { key: "northNode", glyph: "☊", label: "North Node", hint: "what you are being pulled towards" },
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
  northNode: "Aries",
};

/** Named by silhouette, not by identity — it is a drawing decision. */
const PRESENTATION_LABEL: Record<Presentation, string> = {
  feminine: "Feminine",
  neutral: "Neutral",
  masculine: "Masculine",
};

const PRESENTATION_HINT: Record<Presentation, string> = {
  feminine: "Narrower shoulder, fuller hip. Skirts by default.",
  neutral: "Even through the shoulder and hip.",
  masculine: "Broader shoulder, narrower hip.",
};

export function Onboarding({ onStart }: { onStart: (player: NewPlayer) => void }) {
  const [displayName, setDisplayName] = useState("");
  const [chart, setChart] = useState<ChartInput>(EMPTY_CHART);
  const [environment, setEnvironment] = useState<EnvironmentKey>("caves");
  const [presentation, setPresentation] = useState<Presentation>("neutral");
  const [askOpen, setAskOpen] = useState(false);

  return (
    <div className="sl-root">
      {askOpen && <AstrologerForm onClose={() => setAskOpen(false)} />}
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

        {/* Asked, because the chart cannot say and should not pretend to. It
            sets how the figure is built; everything else about her is either
            derived from the chart or changed at the mirror later. */}
        <p className="sl-section-label">How should we build you?</p>
        <div className="sl-presentations">
          {PRESENTATIONS.map((key) => (
            <button
              key={key}
              type="button"
              className="sl-env"
              aria-pressed={presentation === key}
              onClick={() => setPresentation(key)}
            >
              <span className="sl-env-name">{PRESENTATION_LABEL[key]}</span>
              <span className="sl-env-blurb">{PRESENTATION_HINT[key]}</span>
            </button>
          ))}
        </div>

        <p className="sl-section-label">Your placements</p>
        {/* Nine placements is nine more than most people know, and someone who
            has only ever been told their sun sign stops here. So the way out is
            offered at the wall itself rather than buried in a help page. */}
        <div className="sl-ask-offer">
          <p className="sl-ask-offer-line">Don&rsquo;t know yours?</p>
          <p className="sl-ask-offer-sub">
            Send us your birth date, time and place and we will work them out and email them back,
            free.
          </p>
          <button type="button" className="sl-do sl-do-small" onClick={() => setAskOpen(true)}>
            <Sparkles size={12} /> Ask an astrologer
          </button>
        </div>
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
        <p className="sl-env-note">
          {ENVIRONMENT_NOTE} You can change it later from any window.
        </p>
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
          onClick={() =>
            onStart({ displayName: displayName.trim() || "You", chart, environment, presentation })
          }
        >
          Begin
        </button>
      </div>
    </div>
  );
}
