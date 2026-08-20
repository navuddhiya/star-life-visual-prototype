/**
 * Star Check, on the computer in the Hobby room.
 *
 * A separate game of Navu's — read a described person, pick their Sun, Moon and
 * Rising out of four charts — brought in as a mini-game. It exists here for the
 * reason it exists at all: making the Sun/Moon/Rising distinction click. Star
 * Life spends all day telling you what your placements suggest and never once
 * checks whether you can tell them apart.
 *
 * ---
 *
 * On a scoring game inside an app whose own rules forbid reward loops.
 *
 * AGENTS.md rules out "purchases, ads, currency, XP, levels, fan counts, or
 * artificial reward loops". That constraint is about the care loop — Mind, Body
 * and Soul must never become something to grind, or the app is doing the
 * opposite of what it claims.
 *
 * Star Check is not the care loop. It is the teaching half of the product
 * wearing a game, and it is sealed off from the other half completely:
 *
 *   - Playing costs no energy.
 *   - Winning moves no stat, no mood, and nothing on the nodal rail.
 *   - The score is not saved. It lasts as long as the window is open.
 *
 * That last one is deliberate rather than unfinished. A persisted high score is
 * a reason to come back and beat it, which is the reward loop the rules are
 * about. Here you play until you stop, and the thing you keep is whether you
 * can read a chart — which the accuracy breakdown at the end tells you, and
 * which is not a number to beat.
 */

import { useState } from "react";
import { RotateCcw, X, Zap } from "lucide-react";

import { describeEarning, POINTS_PER_ENERGY, type Grant } from "../domain/earned";
import {
  advance,
  answer,
  C,
  comboLabel,
  newGame,
  pct,
  PLACEMENTS,
  weakest,
  type Combo,
  type GameState,
} from "../minigame/starcheck";

/** One of the four charts on offer. */
function ChartOption({
  combo,
  index,
  disabled,
  state,
  onPick,
}: {
  combo: Combo;
  index: number;
  disabled: boolean;
  /** "right" and "wrong" only once the answer is in. */
  state: "open" | "right" | "wrong" | "dim";
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      className="sl-sc-option"
      data-state={state}
      disabled={disabled}
      onClick={onPick}
      aria-label={`Chart ${index + 1}: ${comboLabel(combo)}`}
    >
      {PLACEMENTS.map((placement) => (
        <span key={placement.key} className="sl-sc-cell">
          <span className="sl-sc-cell-label">{placement.label}</span>
          <span className="sl-sc-cell-sign">{C.signs[combo[placement.key]]}</span>
        </span>
      ))}
    </button>
  );
}

export function StarCheck({
  earnedToday,
  onEarn,
  onClose,
}: {
  /** Energy the computer has already paid out today. */
  earnedToday: number;
  onEarn: (unpaidPoints: number) => Grant;
  onClose: () => void;
}) {
  const [game, setGame] = useState<GameState>(newGame);
  /**
   * Points already exchanged for energy in this run.
   *
   * Paying as the run goes rather than all at the end: quitting halfway should
   * not forfeit the people you read correctly. Only what was actually paid for
   * is marked spent, so points the daily cap refused stay owed rather than
   * quietly vanishing.
   */
  const [paid, setPaid] = useState(0);
  const [justEarned, setJustEarned] = useState(0);
  const { persona, feedback } = game;

  const play = (next: GameState) => {
    setGame(next);
    const grant = onEarn(next.score - paid);
    if (grant.granted > 0) {
      setPaid((current) => current + grant.spent);
      setJustEarned(grant.granted);
    } else {
      setJustEarned(0);
    }
  };

  if (game.phase === "over") {
    return (
      <div className="sl-sheet sl-sheet-narrow" role="dialog" aria-modal="true" aria-label="Star Check">
        <div className="sl-sheet-head">
          <h2 className="sl-mirror-title">Star Check</h2>
          <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>

        <div className="sl-sheet-body">
          <p className="sl-sc-final">{game.score} points</p>
          <p className="sl-transit-note">
            {game.log.filter(Boolean).length} of {game.log.length} people read correctly, best streak{" "}
            {game.best}.
          </p>
          <p className="sl-transit-note">
            {paid > 0
              ? `${paid / POINTS_PER_ENERGY} energy earned. ${describeEarning(earnedToday, 0)}`
              : describeEarning(earnedToday, game.score)}
          </p>

          {/* What you actually came away with. Which of the three you read
              worst is the useful output; the score is just how long it took. */}
          <p className="sl-section-label">How you read each one</p>
          <div className="sl-sc-stats">
            {PLACEMENTS.map((placement) => (
              <div key={placement.key} className="sl-sc-stat">
                <span className="sl-sc-stat-value">{pct(game.stats[placement.key])}</span>
                <span className="sl-sc-stat-label">{placement.label}</span>
              </div>
            ))}
          </div>
          {weakest(game) && <p className="sl-transit-note">{weakest(game)}</p>}

          <div className="sl-ask-actions">
            <button type="button" className="sl-do sl-do-small" onClick={onClose}>
              Back to the room
            </button>
            {/* A new run keeps `paid` at zero because the score resets with it;
                the day's allowance is what stops a second run paying twice. */}
            <button
              type="button"
              className="sl-do"
              onClick={() => {
                setGame(newGame());
                setPaid(0);
                setJustEarned(0);
              }}
            >
              <RotateCcw size={12} /> Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const revealed = game.phase === "revealed";

  return (
    <div className="sl-sheet" role="dialog" aria-modal="true" aria-label="Star Check">
      <div className="sl-sheet-head">
        <h2 className="sl-mirror-title">Star Check</h2>
        <span className="sl-sc-score">
          <span className="sl-sc-lives" aria-label={`${game.lives} lives left`}>
            {"◆".repeat(Math.max(0, game.lives))}
            <span className="sl-sc-lives-gone">{"◇".repeat(Math.max(0, 3 - game.lives))}</span>
          </span>
          {game.score}
          {game.streak > 1 && <span className="sl-sc-streak">×{game.streak}</span>}
        </span>
        {/* How far the next point is and how much is left today, so the
            exchange is legible while you play rather than a surprise. */}
        <span className="sl-sc-rate" title={`${POINTS_PER_ENERGY} points to a point of energy`}>
          {describeEarning(earnedToday, game.score - paid)}
        </span>
        <button type="button" className="sl-bubble-close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>

      <div className="sl-sheet-body">
        <p className="sl-sc-who">
          {persona.name}, {persona.age}
        </p>
        <ul className="sl-sc-lines">
          {persona.lines.map((line, index) => (
            <li key={index}>
              <span className="sl-sc-mark" aria-hidden="true">
                {line.icon}
              </span>
              {line.text}
            </li>
          ))}
        </ul>

        <p className="sl-section-label">Which chart is this?</p>
        <div className="sl-sc-options">
          {game.options.map((combo, index) => {
            const isCorrect =
              revealed && feedback
                ? combo.sun === feedback.correct.sun &&
                  combo.moon === feedback.correct.moon &&
                  combo.rising === feedback.correct.rising
                : false;
            const isChosen =
              revealed && feedback
                ? combo.sun === feedback.chosen.sun &&
                  combo.moon === feedback.chosen.moon &&
                  combo.rising === feedback.chosen.rising
                : false;
            return (
              <ChartOption
                key={index}
                combo={combo}
                index={index}
                disabled={revealed}
                state={
                  !revealed ? "open" : isCorrect ? "right" : isChosen ? "wrong" : "dim"
                }
                onPick={() => play(answer(game, combo))}
              />
            );
          })}
        </div>

        {revealed && feedback && (
          <div className="sl-sc-reveal" data-right={feedback.right}>
            <p className="sl-sc-verdict">
              {feedback.right ? `Right — ${feedback.points} points` : "Not that one"}
            </p>

            {/* A point of energy is a point of energy. The app that will not
                congratulate you for going for a walk is not going to throw
                confetti for a quiz. */}
            {justEarned > 0 && (
              <p className="sl-sc-earned">
                <Zap size={12} strokeWidth={2.5} aria-hidden="true" />
                {justEarned === 1 ? "That's a point of energy" : `That's ${justEarned} energy`}
              </p>
            )}
            {/* Which of the three you got, whether or not the whole answer was
                right. Getting two of three is real progress and a bare "wrong"
                hides it. */}
            <p className="sl-sc-got">
              {PLACEMENTS.map((placement) => (
                <span key={placement.key} data-got={feedback.got[placement.key]}>
                  {placement.label}
                </span>
              ))}
            </p>
            <p className="sl-sc-house">{feedback.houseNote}</p>

            {/* The teaching moment: which line was signalling what. Without
                this it is a quiz; with it, it is the thing the game is for. */}
            <ul className="sl-sc-sources">
              {persona.lines
                .filter((line) => line.from)
                .map((line, index) => (
                  <li key={index}>
                    <strong>{PLACEMENTS.find((p) => p.key === line.from)?.label}</strong> — {line.text}
                  </li>
                ))}
            </ul>

            <div className="sl-transit-actions">
              <button
                type="button"
                className="sl-do"
                onClick={() => {
                  setGame(advance(game));
                  setJustEarned(0);
                }}
              >
                {game.lives <= 0 ? "See how you did" : "Next person"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
