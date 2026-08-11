/**
 * The pause panel, opened from the Star Life mark.
 *
 * Its main job is the backup that ADR-0001 requires: everything lives in this
 * browser, so clearing site data would otherwise end a player's history with
 * nothing to restore from.
 */

import { useRef, useState } from "react";

import { resolveChart } from "../domain/chart";
import type { PlayerRecord } from "../persistence/repository";
import { describePlacement, SYSTEM_NOTE } from "./placements";

export interface SettingsPanelProps {
  record: PlayerRecord;
  onExport: () => void;
  onImport: (file: File) => Promise<string | null>;
  onReset: () => void;
  onClose: () => void;
}

export function SettingsPanel({ record, onExport, onImport, onReset, onClose }: SettingsPanelProps) {
  const [error, setError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  // The chart as the app reads it, so a player can check it is right.
  const chart = resolveChart(record.chart);
  const shown = ["rising", "moon_sign", "mercury_sign", "venus_sign", "mars_sign", "jupiter_sign", "saturn_placement", "neptune_placement"];

  return (
    <div className="sl-panel-backdrop" onClick={onClose} role="presentation">
      <section
        className="sl-panel"
        aria-label="Your details"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="sl-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <h2 className="sl-panel-title">{record.displayName}</h2>
        <p className="sl-panel-note">{SYSTEM_NOTE}</p>

        <div className="sl-panel-chart">
          {shown.map((category) => {
            const placement = chart[category];
            if (!placement?.value) return null;
            const described = describePlacement(category, placement.value);
            return (
              <span className="sl-chip" key={category}>
                <span aria-hidden="true">{described.glyph}</span>
                <span>
                  {described.word} {described.detail}
                </span>
              </span>
            );
          })}
        </div>

        <p className="sl-panel-label">Your copy</p>
        <p className="sl-panel-body">
          Everything is kept in this browser. Save a copy so it survives a cleared cache or a new
          device.
        </p>

        <div className="sl-panel-row">
          <button type="button" className="sl-panel-button" onClick={onExport}>
            Save a copy
          </button>
          <button type="button" className="sl-panel-button" onClick={() => fileInput.current?.click()}>
            Restore from a file
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="sl-visually-hidden"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setError(await onImport(file));
              event.target.value = "";
            }}
          />
        </div>

        {error && <p className="sl-refusal">{error}</p>}

        <p className="sl-panel-label">Start again</p>
        <p className="sl-panel-body">
          This clears your placements and everything you have done. Save a copy first if you want
          it back.
        </p>

        {confirmingReset ? (
          <div className="sl-panel-row">
            <button type="button" className="sl-panel-button sl-panel-danger" onClick={onReset}>
              Yes, clear it
            </button>
            <button type="button" className="sl-panel-button" onClick={() => setConfirmingReset(false)}>
              Keep it
            </button>
          </div>
        ) : (
          <div className="sl-panel-row">
            <button type="button" className="sl-panel-button" onClick={() => setConfirmingReset(true)}>
              Start again
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
