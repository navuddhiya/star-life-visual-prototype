/**
 * The shell: one room at a time, with persistent chrome over it.
 *
 * Owns bootstrap, the day/night toggle, and which station the player has open.
 * State lives in `useGame`; this file only arranges it.
 */

import { BookOpen, ImageOff, ImagePlus, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { appearanceFor, rulerSignOf, type Appearance } from "../domain/appearance";
import { needsSelfCheck } from "../domain/selfcheck";
import { localDate } from "../domain/state";

import { bearing } from "../domain/bearing";
import { closeOf } from "../domain/dayclose";
import { describeAbsence } from "../domain/daylight";
import { observe } from "../domain/learning";
import { currentNeed, NEED_LABEL } from "../domain/needs";
import { currentTransits } from "../domain/transits";
import { nodalAxis, nodalBand, NODAL_READING } from "../domain/nodes";
import { ENVIRONMENTS } from "../scene/environments";
import { resolveChart } from "../domain/chart";
import { DayCloseSheet } from "./DayCloseSheet";
import { Desktop, type Program } from "./Desktop";
import { Goals } from "./Goals";
import { EnvironmentPicker } from "./EnvironmentPicker";
import { Journal } from "./Journal";
import { Mirror } from "./Mirror";
import { SkyCard } from "./SkyCard";
import { StarCheck } from "./StarCheck";
import { ActionBubble, NodalRail, ResourceRail, RoomNavigator } from "./parts";
import { PANEL_VARS, RoomStage, stationAnchor, stationLabel } from "./RoomStage";
import { Onboarding } from "./Onboarding";
import { SettingsPanel } from "./SettingsPanel";
import { catalog, neatnessFor, ROOM_FAMILY, ROOM_LABEL, ROOMS, useGame } from "./useGame";
import "./shell.css";

/** Long enough to read the numbers rise, short enough not to be a cutscene. */
const REACTION_MS = 1500;

/** The inverse of ROOM_FAMILY, for turning a need back into a direction. */
const FAMILY_ROOM = Object.fromEntries(
  Object.entries(ROOM_FAMILY).map(([room, family]) => [family, room]),
) as Record<string, (typeof ROOMS)[number]>;

/**
 * The moment after an action lands.
 *
 * Doing something changed three numbers silently, which is the least
 * Tamagotchi thing possible — the whole point of caring for something is
 * watching it respond. This holds the last successful action's effect for long
 * enough to be seen, then lets go.
 */
function useCareMoment(result: ReturnType<typeof useGame>["lastResult"]) {
  const [moment, setMoment] = useState<{ mind: number; body: number; soul: number; key: number } | null>(null);
  const seen = useRef<unknown>(null);

  useEffect(() => {
    if (!result?.ok || result === seen.current) return;
    seen.current = result;

    // What actually changed, not what the action offered. At Mind 95 a +17
    // action gives you 5, and the rings would disagree with the number that
    // just floated past if this used the catalog value.
    const { before, after } = result.event;
    setMoment({
      mind: Math.round(after.mind - before.mind),
      body: Math.round(after.body - before.body),
      soul: Math.round(after.soul - before.soul),
      // A fresh key restarts the animation when two actions land in a row.
      key: Date.now(),
    });
    const done = setTimeout(() => setMoment(null), REACTION_MS);
    return () => clearTimeout(done);
  }, [result]);

  return moment;
}

export function GameShell() {
  const game = useGame();
  const [openStation, setOpenStation] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  // Sitting down at the machine and running something on it are two steps: the
  // desktop is a launcher, and it says what each program is before it starts.
  const [pc, setPc] = useState<"shut" | "desktop" | Program>("shut");
  const [mirrorOpen, setMirrorOpen] = useState(false);
  const [envOpen, setEnvOpen] = useState(false);
  const [artError, setArtError] = useState<string | null>(null);
  const artInput = useRef<HTMLInputElement>(null);
  const care = useCareMoment(game.lastResult);

  /**
   * Night comes from the clock. The button overrides it, and says so.
   *
   * It used to be the only source, which made the hour a preference. Keeping a
   * manual override matters for looking at the room you are not currently in —
   * but the default has to be the truth, or the app is not running on your day.
   */
  const [override, setOverride] = useState<boolean | null>(null);
  const isNight = override ?? game.clockIsNight;

  if (game.status === "loading") {
    return (
      <div className="sl-root">
        <p style={{ color: "var(--ink-muted)", fontFamily: "var(--font-display)", letterSpacing: "0.16em" }}>
          LOADING
        </p>
      </div>
    );
  }

  if (game.status === "onboarding" || !game.record) {
    return <Onboarding onStart={(player) => void game.start(player)} />;
  }

  const { record, bundle, room } = game;
  const env = ENVIRONMENTS[record.environment];

  // Every action at the chosen station, not just the first: the Bedroom puts
  // most of its actions on the bed, and showing one made six look like one.
  const atStation = bundle?.items.filter((item) => item.action.stationId === openStation) ?? [];
  // The bubble hangs off the furniture it belongs to, so it needs the station's
  // position rather than a fixed place on the screen.
  const anchor = openStation ? stationAnchor(room, openStation) : null;

  const refusal =
    game.lastResult && !game.lastResult.ok && game.lastResult.reason !== "insufficient_energy"
      ? game.lastResult.message
      : null;

  const outstanding = bundle?.items.filter((item) => item.completedAt === null).length ?? 0;

  // Who she is. The ruler of the rising sign is looked up in the chart the
  // player gave; Leo rising asks for the Sun, which this model never collects,
  // so it comes back null and the derivation reads as undiluted Leo.
  const rising = record.chart.rising;
  const rulerSign = rulerSignOf(record.chart);
  // Null for a record written before the north node was asked for; the rail
  // stays put and says how to switch it on.
  const nodes = record.chart.northNode ? nodalAxis(rising, record.chart.northNode) : null;
  const look = appearanceFor(record.chart, record.appearance as Partial<Appearance> | undefined);

  /**
   * The day's closing, once she has gone to bed.
   *
   * Built from the day's own log rather than from the live state, so it says
   * what the day was rather than what this moment is. Shown until dismissed;
   * `dayClosed` is what stops it coming back tomorrow morning.
   */
  const todayLog = record.days?.[game.today];
  const dayClose =
    game.dayNeedsClosing && todayLog
      ? closeOf(game.today, todayLog, game.sky, observe(record.days))
      : null;

  const asleep = record.state.sleepState === "asleep";
  const anythingOpen = journalOpen || mirrorOpen || envOpen || panelOpen || pc !== "shut";

  // What is overhead right now. The goal tracker only offers what the sky is
  // actually asking of this chart, so it needs the same reading the journal
  // does — and both are cheap enough to compute per render.
  const transits = currentTransits(resolveChart(record.chart), new Date());

  // What is asking, and which way to go for it. Null most of the time — a
  // marker that is always on is not a signal, it is decoration. Silent while
  // she sleeps: "Body is low, try the Kitchen" is not advice you can act on.
  const need = asleep ? null : currentNeed(record.state, catalog);
  const wantedRoom = need ? FAMILY_ROOM[need.family] : null;
  const towards =
    wantedRoom && wantedRoom !== room
      ? ROOMS.indexOf(wantedRoom) > ROOMS.indexOf(room)
        ? "next"
        : "prev"
      : null;

  return (
    // The chrome accent is constant: BRAND.md caps the palette at three colours,
    // so environments change the room rather than the HUD.
    <div className="sl-root">
      <div className="sl-rotate">
        <strong>Turn your phone sideways</strong>
        <span>The rooms are wider than they are tall.</span>
      </div>

      {/* Which side a panel is docked on, so the chevron on that side can step
          aside rather than sit behind it unreachable. */}
      <div className="sl-stage" style={PANEL_VARS} data-panel={anchor && atStation.length > 0 ? anchor.side : undefined}>
        <RoomStage
          room={room}
          env={env}
          bundle={bundle}
          energy={record.state.energy}
          asleep={asleep}
          isNight={isNight}
          mood={record.state.mood}
          bearing={bearing(record.state, Date.now())}
          care={care}
          neatness={neatnessFor(record.chart).band}
          wallArt={record.wallArt?.[room]}
          onPickArt={() => artInput.current?.click()}
          onOpenJournal={() => setJournalOpen(true)}
          onOpenStarCheck={() => setPc("desktop")}
          onOpenMirror={() => setMirrorOpen(true)}
          onOpenEnvironment={() => setEnvOpen(true)}
          look={look}
          openStation={openStation}
          onSelectStation={(station) => {
            game.dismissResult();
            // Tapping the open station closes it. A hotspot that only ever
            // opens leaves the player hunting for the ✕ to get back to the room.
            setOpenStation((current) => (current === station ? null : station));
          }}
        />

        <ResourceRail state={record.state} onOpenPanel={() => setPanelOpen(true)} />
        <RoomNavigator
          room={room}
          towards={towards}
          onChange={(next) => {
            setOpenStation(null);
            game.setRoom(next);
          }}
        />

        {/* Back after a while. Said once, plainly, and gone the moment they do
            anything — the point is that the absence was noticed, not that it
            has to be answered for. */}
        {artError && (
          <button type="button" className="sl-return" onClick={() => setArtError(null)}>
            <span className="sl-return-line">That picture would not hang</span>
            <span className="sl-return-sub">{artError}</span>
          </button>
        )}

        {game.away && (
          <button type="button" className="sl-return" onClick={game.dismissAway}>
            <span className="sl-return-line">{describeAbsence(game.away)}</span>
            <span className="sl-return-sub">Everything kept going without you.</span>
          </button>
        )}

        {/* An empty room is the plainest way to say where she is, but it is not
            an explanation. This is the explanation, and the way back. */}
        {asleep && room !== "bedroom" && (
          <button type="button" className="sl-return" onClick={() => game.setRoom("bedroom")}>
            <span className="sl-return-line">She's asleep</span>
            <span className="sl-return-sub">
              Resting twice as fast as she would awake. Tap to go and wake her.
            </span>
          </button>
        )}

        {/* The one thing that arrives because the sky moved rather than because
            you tapped something — which is exactly why it waits for a moment
            when you have not just opened something else. An interruption that
            lands on top of the thing you deliberately went to is not an
            interruption, it is a collision. */}
        {game.sky && !dayClose && !anythingOpen && (
          <SkyCard event={game.sky} onDismiss={() => game.dismissSky(game.sky!.id)} />
        )}

        <footer className="sl-dock">
          <div className="sl-room-card">
            <div className="sl-room-name">{ROOM_LABEL[room]}</div>
            {/* Said in every room, not only the Bedroom: whether she is asleep
                is a fact about her, not about where you are standing. */}
            <div className="sl-room-count">
              {asleep ? "asleep" : outstanding === 0 ? "all done today" : `${outstanding} to do`}
            </div>
            {need && wantedRoom && (
              <div className="sl-room-need">
                {NEED_LABEL[need.stat]} is low
                {wantedRoom === room ? " — you're in the right room" : ` · try the ${ROOM_LABEL[wantedRoom]}`}
              </div>
            )}
          </div>

          <NodalRail
            value={record.state.nodal ?? 0}
            axis={nodes}
            reading={NODAL_READING[nodalBand(record.state.nodal ?? 0)]}
          />

          {/* Two presses and you are back on the clock: override, then auto. */}
          <button
            type="button"
            className="sl-utility"
            onClick={() => setJournalOpen(true)}
            aria-label="Journal"
          >
            <BookOpen size={17} />
          </button>

          {/* A plain button that opens the one file input below, rather than a
              label wrapping its own. One input, one owner, and nothing else on
              the page can activate it by association. */}
          <button
            type="button"
            className="sl-utility"
            onClick={() => artInput.current?.click()}
            aria-label={`Hang a picture in the ${ROOM_LABEL[room]}`}
          >
            <ImagePlus size={17} />
          </button>

          {record.wallArt?.[room] && (
            <button
              type="button"
              className="sl-utility"
              onClick={() => game.clearArt(room)}
              aria-label="Take the picture down"
            >
              <ImageOff size={17} />
            </button>
          )}

          <button
            type="button"
            className="sl-utility"
            data-override={override !== null}
            onClick={() => setOverride((current) => (current === null ? !game.clockIsNight : null))}
            aria-label={
              override === null
                ? `Following your clock — currently ${isNight ? "night" : "day"}. Tap to hold the other.`
                : "Holding a preview. Tap to follow your clock again."
            }
          >
            {isNight ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </footer>

        {/* The only file input in the app, driven from the button in the dock
            and from the picture on the wall. */}
        <input
          ref={artInput}
          type="file"
          accept="image/*"
          className="sl-visually-hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setArtError(await game.hangArt(room, file));
          }}
        />

        {journalOpen && (
          <Journal
            chart={resolveChart(record.chart)}
            journal={record.journal ?? []}
            notes={record.transitNotes ?? {}}
            askSelfCheck={needsSelfCheck(record.state, localDate(Date.now(), record.timeZone))}
            onSelfCheck={game.recordSelfCheck}
            onWrite={game.writeEntry}
            onNote={game.noteOccurrence}
            onClose={() => setJournalOpen(false)}
          />
        )}

        {envOpen && (
          <EnvironmentPicker
            current={record.environment}
            onChoose={(key) => {
              game.setEnvironment(key);
              setEnvOpen(false);
            }}
            onClose={() => setEnvOpen(false)}
          />
        )}

        {pc === "desktop" && (
          <Desktop
            earnedToday={game.earnedToday}
            onOpen={(program) => setPc(program)}
            onClose={() => setPc("shut")}
          />
        )}
        {pc === "starcheck" && (
          <StarCheck
            earnedToday={game.earnedToday}
            onEarn={game.earnEnergy}
            onClose={() => setPc("desktop")}
          />
        )}
        {pc === "goals" && (
          <Goals
            goals={record.goals ?? []}
            transits={transits}
            today={game.today}
            onAdd={game.addGoal}
            onComplete={game.completeGoal}
            onNote={game.noteGoal}
            onClose={() => setPc("desktop")}
          />
        )}

        {dayClose && <DayCloseSheet close={dayClose} onClose={game.dismissDayClose} />}

        {mirrorOpen && (
          <Mirror
            rising={rising}
            rulerSign={rulerSign}
            venusSign={record.chart.venus}
            look={look}
            env={env}
            onChange={game.changeAppearance}
            onReset={game.resetAppearance}
            onClose={() => setMirrorOpen(false)}
          />
        )}

        {panelOpen && (
          <SettingsPanel
            record={record}
            onExport={game.exportRecord}
            onImport={game.importRecord}
            onReset={() => {
              setPanelOpen(false);
              void game.reset();
            }}
            onClose={() => setPanelOpen(false)}
          />
        )}

        {atStation.length > 0 && !panelOpen && anchor && (
          <ActionBubble
            items={atStation}
            stationName={stationLabel(openStation!)}
            energy={record.state.energy}
            sleepState={record.state.sleepState}
            refusal={refusal}
            anchor={anchor}
            onPerform={(actionId) => void game.perform(actionId)}
            onClose={() => {
              game.dismissResult();
              setOpenStation(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
