/**
 * The mirror.
 *
 * You arrive already looking like something — the rising sign gives the form,
 * its traditional ruler puts its own signature on it, and the sign that ruler
 * sits in supplies the temperament. This is where you disagree with any of it.
 *
 * Every slider says what the chart suggested and offers it back, so the
 * derivation is legible rather than a starting point you can never find again.
 */

import { RotateCcw, X } from "lucide-react";
import { Fragment } from "react";

import {
  deriveAppearance,
  OUTFIT_CUTS,
  PRESENTATIONS,
  TRADITIONAL_RULER,
  type Appearance,
} from "../domain/appearance";
import type { ZodiacSign } from "../content/types";
import { CharacterPreview } from "../scene/character";
import { stylesByGroup } from "../scene/hair";
import type { EnvironmentTokens } from "../scene/environments";
import { EYE_COLOURS, HAIR_COLOURS, OUTFIT_COLOURS, SKIN_TONES } from "../scene/palette";

const SLIDERS: Array<{ key: keyof Appearance; label: string; low: string; high: string }> = [
  { key: "height", label: "Stature", low: "Short", high: "Tall" },
  { key: "build", label: "Build", low: "Slight", high: "Solid" },
  { key: "faceLength", label: "Face", low: "Round", high: "Long" },
  { key: "features", label: "Features", low: "Soft", high: "Sharp" },
];

const RULER_LABEL: Record<string, string> = {
  sun: "the Sun",
  moon: "the Moon",
  mercury: "Mercury",
  venus: "Venus",
  mars: "Mars",
  jupiter: "Jupiter",
  saturn: "Saturn",
};

export interface MirrorProps {
  rising: ZodiacSign;
  rulerSign: ZodiacSign | null;
  venusSign: ZodiacSign | null;
  look: Appearance;
  /** For the clothes in the preview, which pick up the room. */
  env: EnvironmentTokens;
  onChange: (change: Partial<Appearance>) => void;
  onReset: () => void;
  onClose: () => void;
}

export function Mirror({ rising, rulerSign, venusSign, look, env, onChange, onReset, onClose }: MirrorProps) {
  const suggested = deriveAppearance(rising, rulerSign, venusSign);
  const ruler = RULER_LABEL[TRADITIONAL_RULER[rising]];

  return (
    <div className="sl-sheet" role="dialog" aria-modal="true" aria-label="How you look">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">How you look</h2>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close the mirror">
          <X size={14} />
        </button>
      </div>

      {/* She stands in the panel while you change her, so every slider is
          something you watch rather than something you guess at. */}
      <div className="sl-mirror-stage">
        <CharacterPreview look={look} env={env} />
      </div>

      <div className="sl-sheet-body">
        <p className="sl-transit-note">
          {rising} rising, ruled by {ruler}
          {rulerSign ? `, in ${rulerSign}` : " — which this chart does not record, so the reading is pure " + rising}.
          {" "}The sign gives the form, its ruler signs it, and where that ruler sits sets the temper.
          {venusSign && ` Venus in ${venusSign} chose the ${suggested.outfitCut} cut.`}
        </p>

        {SLIDERS.map(({ key, label, low, high }, index) => {
          const value = look[key] as number;
          const suggests = suggested[key as keyof typeof suggested] as number;
          const changed = Math.abs(value - suggests) > 0.005;

          return (
            <Fragment key={key}>
            <div className="sl-mirror-row">
              <div className="sl-mirror-head">
                <span className="sl-mirror-label">{label}</span>
                {changed && (
                  <button
                    type="button"
                    className="sl-mirror-revert"
                    onClick={() => onChange({ [key]: suggests } as Partial<Appearance>)}
                  >
                    back to {Math.round(suggests * 100)}
                  </button>
                )}
              </div>
              <div className="sl-mirror-track">
                <span>{low}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(value * 100)}
                  aria-label={`${label}, ${low} to ${high}`}
                  onChange={(event) =>
                    onChange({ [key]: Number(event.target.value) / 100 } as Partial<Appearance>)
                  }
                />
                <span>{high}</span>
              </div>
            </div>

            </Fragment>
          );
        })}

        {/* One control for hair. A haircut is a length and a texture together
            — nobody has "0.6 long, wavy", they have a shoulder shag or a curly
            bob — so the list holds whole haircuts and the vibe decides which
            ones are on it.

            A dropdown rather than a grid of buttons: twenty cuts as buttons
            was a wall, and the list is long enough that grouping it by length
            does more for finding a cut than seeing all of it at once. */}
        <div className="sl-mirror-row">
          <label className="sl-mirror-label" htmlFor="sl-haircut">
            Haircut
          </label>
          <select
            id="sl-haircut"
            className="sl-mirror-select"
            value={look.hairStyle}
            onChange={(event) => onChange({ hairStyle: event.target.value })}
          >
            {stylesByGroup(look.presentation).map(([group, styles]) => (
              <optgroup key={group} label={group}>
                {styles.map((style) => (
                  <option key={style.id} value={style.id}>
                    {style.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="sl-mirror-row">
          <span className="sl-mirror-label">Build</span>
          <div className="sl-mirror-choices">
            {PRESENTATIONS.map((key) => (
              <button
                key={key}
                type="button"
                data-on={look.presentation === key}
                onClick={() => onChange({ presentation: key })}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Four cuts, one per element. Venus picks which you start in; all
            four are always here. */}
        <div className="sl-mirror-row">
          <div className="sl-mirror-head">
            <span className="sl-mirror-label">Outfit</span>
            {look.outfitCut !== suggested.outfitCut && (
              <button
                type="button"
                className="sl-mirror-revert"
                onClick={() => onChange({ outfitCut: suggested.outfitCut })}
              >
                back to {suggested.outfitCut}
              </button>
            )}
          </div>
          <div className="sl-mirror-choices">
            {OUTFIT_CUTS.map((key) => (
              <button
                key={key}
                type="button"
                data-on={look.outfitCut === key}
                onClick={() => onChange({ outfitCut: key })}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="sl-mirror-row">
          <span className="sl-mirror-label">Outfit colour</span>
          <div className="sl-swatches">
            {OUTFIT_COLOURS.map((colour, index) => (
              <button
                key={colour}
                type="button"
                style={{ background: colour }}
                data-on={look.outfitMain === index}
                aria-label={`Outfit colour ${index + 1} of ${OUTFIT_COLOURS.length}`}
                onClick={() => onChange({ outfitMain: index })}
              />
            ))}
          </div>
        </div>

        <div className="sl-mirror-row">
          <span className="sl-mirror-label">Second colour</span>
          <div className="sl-swatches">
            {OUTFIT_COLOURS.map((colour, index) => (
              <button
                key={colour}
                type="button"
                style={{ background: colour }}
                data-on={look.outfitAccent === index}
                aria-label={`Second colour ${index + 1} of ${OUTFIT_COLOURS.length}`}
                onClick={() => onChange({ outfitAccent: index })}
              />
            ))}
          </div>
        </div>

        {/* Colouring is never derived — see the note in domain/appearance.ts.
            Presented as swatches in an order, with nothing named. */}
        <div className="sl-mirror-row">
          <span className="sl-mirror-label">Skin</span>
          <div className="sl-swatches">
            {SKIN_TONES.map((tone, index) => (
              <button
                key={tone}
                type="button"
                style={{ background: tone }}
                data-on={look.skinTone === index}
                aria-label={`Skin tone ${index + 1} of ${SKIN_TONES.length}`}
                onClick={() => onChange({ skinTone: index })}
              />
            ))}
          </div>
        </div>

        <div className="sl-mirror-row">
          <span className="sl-mirror-label">Hair colour</span>
          <div className="sl-swatches">
            {HAIR_COLOURS.map((colour, index) => (
              <button
                key={colour}
                type="button"
                style={{ background: colour }}
                data-on={look.hairColour === index}
                aria-label={`Hair colour ${index + 1} of ${HAIR_COLOURS.length}`}
                onClick={() => onChange({ hairColour: index })}
              />
            ))}
          </div>
        </div>

        <div className="sl-mirror-row">
          <span className="sl-mirror-label">Eyes</span>
          <div className="sl-swatches">
            {EYE_COLOURS.map((colour, index) => (
              <button
                key={colour}
                type="button"
                style={{ background: colour }}
                data-on={look.eyeColour === index}
                aria-label={`Eye colour ${index + 1} of ${EYE_COLOURS.length}`}
                onClick={() => onChange({ eyeColour: index })}
              />
            ))}
          </div>
        </div>

        <div className="sl-transit-actions">
          <button type="button" className="sl-do sl-do-small" onClick={onReset}>
            <RotateCcw size={12} /> Back to the chart
          </button>
        </div>
      </div>
    </div>
  );
}
