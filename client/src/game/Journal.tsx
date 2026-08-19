/**
 * The journal.
 *
 * The rest of the app tells you things about your chart. This is the part that
 * asks, and then keeps the answer — which is the only way the product's claim
 * ("learning what works for you") becomes true rather than asserted.
 *
 * Every prompt comes from a transit running right now, and every transit shows
 * the last few times the same thing was overhead, with room to say what was
 * happening then. That table is the whole point: one entry is a diary, three of
 * them against the same sky is a pattern.
 */

import { X } from "lucide-react";
import { useMemo, useState } from "react";

import type { Visit } from "../domain/ephemeris";
import {
  currentTransits,
  describeDegree,
  headlineFor,
  occurrenceKey,
  previousRuns,
  promptFor,
  type Transit,
} from "../domain/transits";
import type { SelfCheck } from "../domain/selfcheck";
import type { ChartProfile } from "../domain/types";
import type { JournalEntry } from "../persistence/repository";

const day = (value: Date | string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function yearsSince(when: Date, now: Date): string {
  const years = (now.getTime() - when.getTime()) / (365.25 * 86_400_000);
  if (years < 0.15) return "weeks ago";
  if (years < 0.9) return `${Math.round(years * 12)} months ago`;
  if (years < 1.6) return "a year ago";
  return `${Math.round(years)} years ago`;
}

/** One past occurrence, with whatever the player remembers about it. */
function Occurrence({
  visit,
  now,
  note,
  onNote,
}: {
  visit: Visit;
  now: Date;
  note: string;
  onNote: (text: string) => void;
}) {
  const [draft, setDraft] = useState(note);
  const dirty = draft.trim() !== note.trim();

  return (
    <li className="sl-occurrence">
      <div className="sl-occurrence-when">
        <span className="sl-occurrence-dates">
          {day(visit.entered)} – {day(visit.left)}
        </span>
        <span className="sl-occurrence-ago">{yearsSince(visit.entered, now)}</span>
      </div>
      <textarea
        className="sl-occurrence-note"
        value={draft}
        rows={2}
        placeholder="What was going on then?"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => dirty && onNote(draft)}
      />
      {dirty && (
        <button type="button" className="sl-do sl-do-small" onClick={() => onNote(draft)}>
          Save
        </button>
      )}
    </li>
  );
}

function TransitPanel({
  transit,
  now,
  entry,
  notes,
  onWrite,
  onNote,
}: {
  transit: Transit;
  now: Date;
  entry: JournalEntry | undefined;
  notes: Record<string, string>;
  onWrite: (text: string) => void;
  onNote: (key: string, text: string) => void;
}) {
  // The search walks an ephemeris, so it is done once per transit rather than
  // on every keystroke in the box below it.
  const runs = useMemo(() => previousRuns(transit, now), [transit.id, now.getTime()]);
  const [draft, setDraft] = useState(entry?.text ?? "");
  const saved = (entry?.text ?? "") === draft.trim() && draft.trim() !== "";

  return (
    <section className="sl-transit">
      <h3 className="sl-transit-head">{headlineFor(transit)}</h3>
      {/* Where in the sign it is, which is what the entry will be stamped
          with — the beginning and the end of a passage are different weeks. */}
      <p className="sl-transit-degree">
        {Math.floor(transit.degree)}° into {transit.sign}
      </p>

      <p className="sl-transit-prompt">{promptFor(transit)}</p>
      <textarea
        className="sl-transit-write"
        value={draft}
        rows={4}
        placeholder="Today…"
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="sl-transit-actions">
        <button type="button" className="sl-do" onClick={() => onWrite(draft)} disabled={saved}>
          {saved ? "Saved" : "Save entry"}
        </button>
      </div>

      <h4 className="sl-occurrence-head">
        {runs.length === 0
          ? "No earlier run in the last sixty years"
          : `Last ${runs.length === 1 ? "time" : `${runs.length} times`} this ran`}
      </h4>
      {runs.length === 0 && (
        <p className="sl-transit-note">
          Slow planets come round once in a lifetime. There is nothing to compare this one against yet.
        </p>
      )}
      <ul className="sl-occurrences">
        {runs.map((visit) => {
          const key = occurrenceKey(transit, visit);
          return (
            <Occurrence
              key={key}
              visit={visit}
              now={now}
              note={notes[key] ?? ""}
              onNote={(text) => onNote(key, text)}
            />
          );
        })}
      </ul>
    </section>
  );
}

/**
 * Why keeping this is worth anything.
 *
 * The journal's whole argument is in the table of past occurrences, and that
 * table is meaningless until someone has been told what it is. Without this the
 * app asks you to write a diary entry against a planet and never says why —
 * which reads as astrology asserting itself, exactly what the rest of the
 * product avoids.
 *
 * Collapsed after the first read: it is an explanation, and an explanation you
 * have already had is clutter. Open by default, because the first time is the
 * time it matters.
 */
function WhyKeepThis() {
  const [open, setOpen] = useState(true);

  return (
    <section className="sl-why-keep" data-open={open}>
      <button
        type="button"
        className="sl-why-keep-head"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span aria-hidden="true">✦</span>
        Why write any of this down
        <span className="sl-why-keep-chevron" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && (
        <div className="sl-why-keep-body">
          <p>
            A transit is not a prediction. It is the same slice of sky coming round again — Mars
            crosses your sixth house roughly every two years, Saturn returns to a sign about every
            twenty-nine. Nothing about that tells you what will happen.
          </p>
          <p>
            What it does give you is a <strong>comparable moment</strong>. If you wrote something
            down the last two times Mars was here, you have three of the same week to lay side by
            side — and three of anything is where a pattern starts to be visible. One entry is a
            diary. Three against the same sky is evidence.
          </p>
          <p>
            So the table under each transit is the point of the journal, not a footnote to it. Every
            entry you write today is what makes the next one worth reading.
          </p>
          <p className="sl-why-keep-caveat">
            It may turn out there is no pattern, and the record will say so just as plainly. That is
            the honest version of this and the only one worth keeping.
          </p>
        </div>
      )}
    </section>
  );
}

const SELF_LABELS: Array<{ key: keyof SelfCheck; label: string }> = [
  { key: "mind", label: "Mind" },
  { key: "body", label: "Body" },
  { key: "soul", label: "Soul" },
];

const STEP_WORDS = ["Empty", "Low", "Steady", "Good", "Full"];

/**
 * Once a day, before anything else: your own read.
 *
 * Asked here rather than on opening the app, because the journal is already
 * the reflective moment and a second daily ritual is one too many. It nudges
 * the tracked stats towards what you said rather than replacing them, so a
 * week of play and one honest answer both count.
 */
function SelfCheckStep({ onDone }: { onDone: (check: SelfCheck) => void }) {
  const [check, setCheck] = useState<SelfCheck>({ mind: 3, body: 3, soul: 3 });

  return (
    <div className="sl-selfcheck">
      <h3 className="sl-transit-head">How are you today?</h3>
      <p className="sl-transit-note">
        Your own reading, before the sky gets a word in. It moves your three a little.
      </p>

      {SELF_LABELS.map(({ key, label }) => (
        <div key={key} className="sl-selfcheck-row">
          <span className="sl-selfcheck-label">{label}</span>
          <div className="sl-selfcheck-steps" role="group" aria-label={label}>
            {[1, 2, 3, 4, 5].map((step) => (
              <button
                key={step}
                type="button"
                data-on={check[key] >= step}
                aria-label={`${label}: ${STEP_WORDS[step - 1]}`}
                aria-pressed={check[key] === step}
                onClick={() => setCheck((current) => ({ ...current, [key]: step }))}
              />
            ))}
          </div>
          <span className="sl-selfcheck-word">{STEP_WORDS[check[key] - 1]}</span>
        </div>
      ))}

      <div className="sl-transit-actions">
        <button type="button" className="sl-do" onClick={() => onDone(check)}>
          That's me today
        </button>
      </div>
    </div>
  );
}

export interface JournalProps {
  chart: ChartProfile;
  journal: JournalEntry[];
  notes: Record<string, string>;
  /** True on the first opening of the day. */
  askSelfCheck: boolean;
  onSelfCheck: (check: SelfCheck) => void;
  onWrite: (transit: Transit, text: string) => void;
  onNote: (key: string, text: string) => void;
  onClose: () => void;
}

export function Journal({
  chart,
  journal,
  notes,
  askSelfCheck,
  onSelfCheck,
  onWrite,
  onNote,
  onClose,
}: JournalProps) {
  const [checking, setChecking] = useState(askSelfCheck);
  // Fixed for the life of the panel, so the sky does not shift under a
  // half-written entry.
  const now = useMemo(() => new Date(), []);
  const transits = useMemo(() => currentTransits(chart, now), [chart, now]);
  const [tab, setTab] = useState<"today" | "past">("today");
  const [openKey, setOpenKey] = useState(transits[0]?.id ?? null);

  const byId = new Map(journal.map((entry) => [entry.id, entry]));
  const today = journal[0]?.date;

  return (
    <div className="sl-sheet" role="dialog" aria-modal="true" aria-label="Journal">
      <div className="sl-sheet-head">
        <div className="sl-tabs">
          <button type="button" data-on={tab === "today"} onClick={() => setTab("today")}>
            Today's sky
          </button>
          <button type="button" data-on={tab === "past"} onClick={() => setTab("past")}>
            Everything written
          </button>
        </div>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close journal">
          <X size={14} />
        </button>
      </div>

      {checking && (
        <div className="sl-sheet-body">
          <SelfCheckStep
            onDone={(check) => {
              onSelfCheck(check);
              setChecking(false);
            }}
          />
        </div>
      )}

      {!checking && tab === "today" && (
        <div className="sl-sheet-body">
          {transits.length === 0 && (
            <p className="sl-transit-note">
              The journal needs your rising sign to know which house a planet is passing through.
            </p>
          )}

          {/* Why any of this is worth the two minutes. Said once, at the top,
              rather than as a tooltip nobody opens — the table of past
              occurrences underneath is meaningless until you know it is a
              table of past occurrences. */}
          <WhyKeepThis />

          {/* One transit open at a time. Seven expanded panels, each with its
              own ephemeris search, is neither readable nor quick. */}
          <div className="sl-transit-picker">
            {transits.map((transit) => (
              <button
                key={transit.id}
                type="button"
                data-on={openKey === transit.id}
                data-written={byId.has(`${today}:${transit.id}`)}
                onClick={() => setOpenKey(transit.id)}
              >
                {transit.label}
                <span>{transit.house}</span>
              </button>
            ))}
          </div>

          {transits
            .filter((transit) => transit.id === openKey)
            .map((transit) => (
              <TransitPanel
                key={transit.id}
                transit={transit}
                now={now}
                entry={journal.find((e) => e.transitId === transit.id && e.date === today)}
                notes={notes}
                onWrite={(text) => onWrite(transit, text)}
                onNote={onNote}
              />
            ))}
        </div>
      )}

      {!checking && tab === "past" && (
        <div className="sl-sheet-body">
          {journal.length === 0 && <p className="sl-transit-note">Nothing written yet.</p>}
          <ul className="sl-history">
            {journal.map((entry) => (
              <li key={entry.id + entry.writtenAt}>
                <div className="sl-history-when">
                  {day(entry.date)}
                  {describeDegree(entry) && <span className="sl-history-degree">{describeDegree(entry)}</span>}
                </div>
                <div className="sl-history-head">{entry.headline}</div>
                <div className="sl-history-prompt">{entry.prompt}</div>
                <p className="sl-history-text">{entry.text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
