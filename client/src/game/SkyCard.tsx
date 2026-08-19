/**
 * The sky, interrupting.
 *
 * The only thing in the game that happens because the sky did rather than
 * because you tapped something, which is why it is allowed to appear over the
 * room uninvited. It appears once per event and then never again.
 *
 * Its weight is legible: a Moon ingress is a line, a Saturn ingress is the same
 * card with a different register and a marker that says so. That difference is
 * the feature — seven bodies moving at seven speeds is the texture, and
 * treating a two-day event and a two-and-a-half-year one identically would
 * throw all of it away.
 */

import { X } from "lucide-react";

import type { SkyEvent } from "../domain/sky";

const GLYPH: Record<string, string> = {
  moon: "☽",
  sun: "☉",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
};

const TONE_NOTE: Record<SkyEvent["tone"], string> = {
  passing: "A passing one",
  notable: "Worth noting",
  rare: "A rare one",
};

const TOUCHES: Record<SkyEvent["touches"], string> = {
  mind: "Mind",
  body: "Body",
  soul: "Soul",
};

export function SkyCard({ event, onDismiss }: { event: SkyEvent; onDismiss: () => void }) {
  return (
    <div className="sl-sky" data-tone={event.tone} role="status">
      <span className="sl-sky-glyph" aria-hidden="true">
        {GLYPH[event.body] ?? "✦"}
      </span>

      <div className="sl-sky-body">
        <span className="sl-sky-tone">{TONE_NOTE[event.tone]}</span>
        <p className="sl-sky-headline">{event.headline}</p>
        <p className="sl-sky-detail">{event.detail}</p>
        {/* What it points at, never what it awards. A bonus for being in the
            right room on the right day would be a reward loop, and AGENTS.md
            rules those out. */}
        <p className="sl-sky-touches">
          It speaks to your <strong>{TOUCHES[event.touches]}</strong>.
        </p>
      </div>

      <button type="button" className="sl-sky-close" onClick={onDismiss} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}
