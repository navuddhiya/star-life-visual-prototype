/**
 * The goal tracker, on the computer.
 *
 * You do not write a goal here, you choose one. Everything on offer is a
 * constructive expression of a transit that is actually running against your
 * chart right now — see the note at the top of `domain/goals.ts` for why that
 * constraint is the feature rather than a limitation of it.
 *
 * Three horizons, and which bodies can fill them is astrology rather than
 * arrangement: the Moon is in a sign for two days so it can only speak for
 * today; Saturn is there for two and a half years so it is what you set a year
 * by. Picking a horizon is therefore a lesson in how fast the sky moves, which
 * is the thing this whole app exists to teach.
 */

import { useState } from "react";
import { Check, Lock, Plus, Unlock, X } from "lucide-react";

import {
  describeGoals,
  HORIZON_LABEL,
  HORIZON_NOTE,
  HORIZONS,
  isDone,
  isLapsed,
  sortGoals,
  suggestionsFor,
  type Goal,
  type Horizon,
  type Suggestion,
} from "../domain/goals";
import type { Transit } from "../domain/transits";

export interface GoalsProps {
  goals: Goal[];
  transits: Transit[];
  /** The player's local date, which is what "today" and "due" mean. */
  today: string;
  onAdd: (suggestion: Suggestion, horizon: Horizon) => void;
  onComplete: (goalId: string) => void;
  onNote: (goalId: string, note: string, isPrivate: boolean) => void;
  onClose: () => void;
}

/** One goal, and what you write when it is done. */
function GoalRow({
  goal,
  today,
  onComplete,
  onNote,
}: {
  goal: Goal;
  today: string;
  onComplete: () => void;
  onNote: (note: string, isPrivate: boolean) => void;
}) {
  const done = isDone(goal);
  const lapsed = isLapsed(goal, today);
  const [draft, setDraft] = useState(goal.note ?? "");
  const [isPrivate, setPrivate] = useState(goal.notePrivate ?? false);
  const dirty = draft.trim() !== (goal.note ?? "").trim() || isPrivate !== (goal.notePrivate ?? false);

  return (
    <li className="sl-goal" data-done={done} data-lapsed={lapsed}>
      <div className="sl-goal-head">
        <button
          type="button"
          className="sl-goal-tick"
          data-on={done}
          disabled={done}
          onClick={onComplete}
          aria-label={done ? "Done" : `Mark done: ${goal.text}`}
        >
          {done && <Check size={13} strokeWidth={3} />}
        </button>
        <div className="sl-goal-text">
          <p>{goal.text}</p>
          {/* The transit as it read when the goal was set. The sky will have
              moved on; a goal read back next year still has to say what it was
              an answer to. */}
          <span className="sl-goal-from">
            {goal.headline} · {HORIZON_LABEL[goal.horizon].toLowerCase()}
            {lapsed && " · the window closed"}
          </span>
        </div>
      </div>

      {/* The note comes after the doing, never before it. */}
      {done && (
        <div className="sl-goal-note">
          <textarea
            rows={2}
            value={draft}
            placeholder="How did it go?"
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="sl-goal-note-foot">
            <button
              type="button"
              className="sl-goal-private"
              data-on={isPrivate}
              onClick={() => setPrivate((current) => !current)}
              aria-pressed={isPrivate}
            >
              {isPrivate ? <Lock size={11} /> : <Unlock size={11} />}
              {isPrivate ? "Private" : "Shareable"}
            </button>
            {dirty && (
              <button
                type="button"
                className="sl-do sl-do-small"
                onClick={() => onNote(draft, isPrivate)}
              >
                Save
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export function Goals({ goals, transits, today, onAdd, onComplete, onNote, onClose }: GoalsProps) {
  const [horizon, setHorizon] = useState<Horizon>("day");
  const [picking, setPicking] = useState(false);

  const suggestions = suggestionsFor(transits, horizon);
  const forHorizon = goals.filter((goal) => goal.horizon === horizon);
  const shown = sortGoals(forHorizon, today);

  return (
    <div className="sl-sheet" role="dialog" aria-modal="true" aria-label="Goals">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">Goals</h2>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>

      <div className="sl-sheet-body">
        <div className="sl-tabs">
          {HORIZONS.map((key) => (
            <button
              key={key}
              type="button"
              data-on={horizon === key}
              onClick={() => {
                setHorizon(key);
                setPicking(false);
              }}
            >
              {HORIZON_LABEL[key]}
            </button>
          ))}
        </div>

        <p className="sl-transit-note">{HORIZON_NOTE[horizon]}</p>

        {picking ? (
          <>
            <p className="sl-section-label">What the sky is asking for</p>
            {suggestions.length === 0 ? (
              <p className="sl-transit-note">
                Nothing at this horizon — the tracker needs your rising sign to know which house a
                planet is passing through.
              </p>
            ) : (
              <ul className="sl-offer">
                {suggestions.map((suggestion) => (
                  <li key={suggestion.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onAdd(suggestion, horizon);
                        setPicking(false);
                      }}
                    >
                      <span className="sl-offer-text">{suggestion.text}</span>
                      <span className="sl-offer-from">{suggestion.headline}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="sl-transit-actions">
              <button type="button" className="sl-do sl-do-small" onClick={() => setPicking(false)}>
                Never mind
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="sl-goal-bar">
              <span className="sl-goal-count">{describeGoals(forHorizon, today)}</span>
              <button type="button" className="sl-do sl-do-small" onClick={() => setPicking(true)}>
                <Plus size={12} /> Add a goal
              </button>
            </div>

            {shown.length === 0 ? (
              <p className="sl-transit-note">
                Nothing set for {HORIZON_LABEL[horizon].toLowerCase()}. What is on offer comes from
                the transits running against your chart right now, so it changes as the sky does.
              </p>
            ) : (
              <ul className="sl-goals">
                {shown.map((goal) => (
                  <GoalRow
                    key={goal.id}
                    goal={goal}
                    today={today}
                    onComplete={() => onComplete(goal.id)}
                    onNote={(note, isPrivate) => onNote(goal.id, note, isPrivate)}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
