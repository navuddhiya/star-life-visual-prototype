/**
 * The app is one screen.
 *
 * It arrived on a template: a router with two routes, a toast host nothing
 * ever called, a tooltip provider the game does not use, and a light theme it
 * overrides on the first line of its own stylesheet. All of that pulled a
 * component library and a router into the bundle to serve a 404 page that
 * cannot be reached, because there is nowhere else to go.
 *
 * There is a room, and an error boundary in case the room fails.
 */

import ErrorBoundary from "./components/ErrorBoundary";
import { GameShell } from "./game/GameShell";

export default function App() {
  return (
    <ErrorBoundary>
      <GameShell />
    </ErrorBoundary>
  );
}
