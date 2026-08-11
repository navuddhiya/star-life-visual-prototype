/**
 * The shell: one room at a time, with persistent chrome over it.
 *
 * Owns bootstrap, the day/night toggle, and which station the player has open.
 * State lives in `useGame`; this file only arranges it.
 */

import { Moon, Sun } from "lucide-react";
import { useState } from "react";

import { ENVIRONMENTS } from "../scene/environments";
import { ActionBubble, ChartStrip, MoodRail, ResourceRail, RoomNavigator } from "./parts";
import { RoomStage, stationAnchor } from "./RoomStage";
import { Onboarding } from "./Onboarding";
import { SettingsPanel } from "./SettingsPanel";
import { ROOM_LABEL, useGame } from "./useGame";
import "./shell.css";

export function GameShell() {
  const game = useGame();
  const [openStation, setOpenStation] = useState<string | null>(null);
  const [isNight, setIsNight] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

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

  // The card shows the first action still outstanding at the chosen station,
  // falling back to a completed one so re-entry still explains itself.
  const atStation = bundle?.items.filter((item) => item.action.stationId === openStation) ?? [];
  const openItem = atStation.find((item) => item.completedAt === null) ?? atStation[0] ?? null;
  // The bubble hangs off the furniture it belongs to, so it needs the station's
  // position rather than a fixed place on the screen.
  const anchor = openStation ? stationAnchor(room, openStation) : null;

  const refusal =
    game.lastResult && !game.lastResult.ok && game.lastResult.reason !== "insufficient_energy"
      ? game.lastResult.message
      : null;

  const outstanding = bundle?.items.filter((item) => item.completedAt === null).length ?? 0;

  return (
    // The chrome accent is constant: BRAND.md caps the palette at three colours,
    // so environments change the room rather than the HUD.
    <div className="sl-root">
      <div className="sl-rotate">
        <strong>Turn your phone sideways</strong>
        <span>The rooms are wider than they are tall.</span>
      </div>

      <div className="sl-stage">
        <RoomStage
          room={room}
          env={env}
          bundle={bundle}
          isNight={isNight}
          mood={record.state.mood}
          onSelectStation={(station) => {
            game.dismissResult();
            setOpenStation(station);
          }}
        />

        <ResourceRail state={record.state} onOpenPanel={() => setPanelOpen(true)} />
        {!openItem && <ChartStrip bundle={bundle} />}
        <RoomNavigator
          room={room}
          onChange={(next) => {
            setOpenStation(null);
            game.setRoom(next);
          }}
        />

        <footer className="sl-dock">
          <div className="sl-room-card">
            <div className="sl-room-name">{ROOM_LABEL[room]}</div>
            <div className="sl-room-count">
              {outstanding === 0 ? "all done today" : `${outstanding} to do`}
              {room === "bedroom" && ` · ${record.state.sleepState}`}
            </div>
          </div>

          <MoodRail mood={record.state.mood} />

          <button
            type="button"
            className="sl-utility"
            onClick={() => setIsNight((night) => !night)}
            aria-pressed={isNight}
            aria-label={isNight ? "Switch to day" : "Switch to night"}
          >
            {isNight ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </footer>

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

        {openItem && !panelOpen && anchor && (
          <ActionBubble
            item={openItem}
            energy={record.state.energy}
            refusal={refusal}
            anchor={anchor}
            onPerform={() => void game.perform(openItem.action.id)}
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
