/**
 * Ask an astrologer.
 *
 * The way past the wall at the front door: nine placements is nine more than
 * most people know, and someone who has only ever been told their sun sign
 * cannot fill the second screen in.
 *
 * It opens the player's own mail client with the message already written. See
 * the note at the top of `domain/enquiry.ts` for why it is a mailto and not a
 * form that posts somewhere — the short version is that birth data is the most
 * identifying thing an astrology app can be handed, and this way the app never
 * holds it at all.
 */

import { useState } from "react";
import { Check, Copy, Mail, X } from "lucide-react";

import {
  composeEnquiry,
  EMPTY_ENQUIRY,
  enquiryAsText,
  enquiryProblems,
  isSendable,
  mailtoFor,
  NO_TIME_NOTE,
  type Enquiry,
} from "../domain/enquiry";

/**
 * Where enquiries go.
 *
 * One constant, because it is the only outward-facing address in the app and it
 * appears in three places on this screen.
 */
export const ASTROLOGER_EMAIL = "hello@starlife.app";

export function AstrologerForm({ onClose }: { onClose: () => void }) {
  const [enquiry, setEnquiry] = useState<Enquiry>(EMPTY_ENQUIRY);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (change: Partial<Enquiry>) => {
    setEnquiry((current) => ({ ...current, ...change }));
    setCopied(false);
  };

  const problems = enquiryProblems(enquiry);
  const ready = isSendable(enquiry);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(enquiryAsText(ASTROLOGER_EMAIL, enquiry));
      setCopied(true);
    } catch {
      // A denied clipboard is not worth an error state — the message is on
      // screen below and can be selected by hand.
      setCopied(false);
    }
  };

  if (sent) {
    return (
      <div className="sl-sheet sl-sheet-narrow" role="dialog" aria-modal="true" aria-label="Sent">
        <div className="sl-sheet-head">
          <h2 className="sl-mirror-title">
            <Mail size={15} aria-hidden="true" /> Off it goes
          </h2>
          <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="sl-sheet-body">
          <p className="sl-transit-note">
            Your mail app should have opened with the message ready. If it did not, copy it and send
            it to <strong>{ASTROLOGER_EMAIL}</strong> yourself.
          </p>
          <p className="sl-transit-note">
            We will read it and reply with your placements. It is free, and it usually takes a day or
            two.
          </p>
          <p className="sl-transit-note">
            In the meantime, fill in whatever you already know and start — the app will follow
            whatever the chart says, and you can correct any of it later from your details.
          </p>
          <div className="sl-transit-actions">
            <button type="button" className="sl-do" onClick={onClose}>
              Back to setup
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sl-sheet" role="dialog" aria-modal="true" aria-label="Ask an astrologer">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">Ask an astrologer</h2>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>

      <div className="sl-sheet-body">
        <p className="sl-transit-note">
          Tell us when and where you were born and we will work out your placements and email them
          back. It is free.
        </p>
        {/* Said before anything is typed, not after it is sent. Birth data is
            the most identifying thing anyone can hand an astrology app, and
            what happens to it is the player's business. */}
        <p className="sl-transit-note">
          This opens your own email app with the message already written. Star Life never sees or
          stores any of it — nothing below is saved to this device.
        </p>

        <div className="sl-fields sl-fields-wide">
          <div className="sl-field">
            <label htmlFor="sl-ask-name">Your name</label>
            <input
              id="sl-ask-name"
              value={enquiry.name}
              onChange={(event) => set({ name: event.target.value })}
              placeholder="So we know who we are writing to"
              autoComplete="name"
            />
          </div>

          <div className="sl-field">
            <label htmlFor="sl-ask-date">
              Date of birth
              <span className="sl-field-hint">day, month and year</span>
            </label>
            <input
              id="sl-ask-date"
              type="date"
              value={enquiry.birthDate}
              onChange={(event) => set({ birthDate: event.target.value })}
            />
          </div>

          <div className="sl-field">
            <label htmlFor="sl-ask-time">
              Time of birth
              <span className="sl-field-hint">as exact as you have it</span>
            </label>
            <input
              id="sl-ask-time"
              type="time"
              value={enquiry.birthTime}
              disabled={!enquiry.timeKnown}
              onChange={(event) => set({ birthTime: event.target.value })}
            />
            <label className="sl-check">
              <input
                type="checkbox"
                checked={!enquiry.timeKnown}
                onChange={(event) => set({ timeKnown: !event.target.checked, birthTime: "" })}
              />
              I do not know the time
            </label>
          </div>

          <div className="sl-field">
            <label htmlFor="sl-ask-place">
              Town and country
              <span className="sl-field-hint">where you were born, not where you live</span>
            </label>
            <input
              id="sl-ask-place"
              value={enquiry.birthPlace}
              onChange={(event) => set({ birthPlace: event.target.value })}
              placeholder="Colombo, Sri Lanka"
              autoComplete="off"
            />
          </div>
        </div>

        {!enquiry.timeKnown && <p className="sl-ask-warn">{NO_TIME_NOTE}</p>}

        <div className="sl-field">
          <label htmlFor="sl-ask-notes">
            Anything else
            <span className="sl-field-hint">optional</span>
          </label>
          <textarea
            id="sl-ask-notes"
            rows={3}
            value={enquiry.notes}
            onChange={(event) => set({ notes: event.target.value })}
            placeholder="A question, or something you are unsure about"
          />
        </div>

        {/* What will actually be sent, in full, before it is sent. Nobody
            should have to guess what an app is about to put in an email with
            their birth details in it. */}
        <p className="sl-section-label">What we will send</p>
        <pre className="sl-ask-preview">{composeEnquiry(enquiry).body}</pre>

        {problems.length > 0 && (
          <p className="sl-ask-warn">
            Still need {problems.length === 1 ? problems[0] : `${problems.slice(0, -1).join(", ")} and ${problems[problems.length - 1]}`}.
          </p>
        )}

        <div className="sl-ask-actions">
          <button type="button" className="sl-do sl-do-small" onClick={() => void copy()}>
            {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy it"}
          </button>
          <a
            className="sl-do"
            href={ready ? mailtoFor(ASTROLOGER_EMAIL, enquiry) : undefined}
            aria-disabled={!ready}
            onClick={(event) => {
              if (!ready) {
                event.preventDefault();
                return;
              }
              setSent(true);
            }}
          >
            <Mail size={13} /> Open my email
          </a>
        </div>
      </div>
    </div>
  );
}
