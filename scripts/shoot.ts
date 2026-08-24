/**
 * Screenshots of the running app.
 *
 * Written after claiming a layering fix twice without looking at it. A stacking
 * bug is invisible in the source — every rule around the settings panel read
 * correctly while the panel rendered underneath the hotspots — and the only
 * honest way to check is to open the thing.
 *
 * It seeds a player straight into IndexedDB so the shots are of the game rather
 * than of the onboarding screen, then opens each room and each panel.
 *
 *   pnpm dev            # in one terminal
 *   pnpm shoot          # in another
 */

import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { chromium } from "playwright";

const URL = process.env.SHOOT_URL ?? "http://localhost:5173";
const OUT = process.env.SHOOT_OUT ?? "screenshots";

/** A player with a chart, some energy spent, and a day's history behind them. */
const RECORD = {
  id: "p-shoot",
  displayName: "Navu",
  timeZone: "Asia/Bangkok",
  chart: {
    rising: "Sagittarius",
    moon: "Libra",
    mercury: "Cancer",
    venus: "Taurus",
    mars: "Virgo",
    jupiter: "Libra",
    saturn: "Pisces",
    neptune: "Capricorn",
    northNode: "Aries",
  },
  environment: "caves",
  state: {
    mind: 76,
    body: 81,
    soul: 81,
    // Low on purpose: the whole point of the hotspot states is what they look
    // like when most of the room is out of reach.
    energy: 5,
    mood: 12,
    sleepState: "awake",
    lastDecayAt: Date.now(),
    lastEnergyAt: Date.now(),
    lastInteractionAt: Date.now(),
    nodal: 4,
  },
  bundles: {},
  appearance: { presentation: "feminine" },
  createdAt: Date.now(),
  version: 1,
};

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });

// Seed before the app boots, so it never shows onboarding. Name, version, store
// and key all have to match `persistence/indexeddb.ts` exactly — the key is
// "current", and getting it wrong lands silently on the onboarding screen.
await page.addInitScript((record) => {
  const open = indexedDB.open("star-life", 1);
  open.onupgradeneeded = () => {
    if (!open.result.objectStoreNames.contains("player")) open.result.createObjectStore("player");
  };
  open.onsuccess = () => {
    const tx = open.result.transaction("player", "readwrite");
    const store = tx.objectStore("player");
    // Only when there is nothing there. This runs before every navigation,
    // including a reload — and a reload that overwrites the record is not a
    // reload, it is a new game, which makes the reopen shot prove nothing.
    const existing = store.get("current");
    existing.onsuccess = () => {
      if (existing.result === undefined) store.put(record, "current");
    };
  };
}, RECORD);

await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForSelector(".sl-stage", { timeout: 15_000 });
await page.waitForTimeout(900);

const shot = async (name: string) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT, `${name}.png`) });
  console.log(`  ${name}.png`);
};

console.log("wrote:");
await shot("01-room");

// A station with several actions, which is where the panel was unreadable.
const hotspot = page.locator(".sl-hotspot").first();
if (await hotspot.count()) {
  // Forced, because a hotspot breathes and Playwright will not click a moving
  // element. The animation is the point of it, so the test bends instead.
  await hotspot.click({ force: true });
  await shot("02-panel");
  await page.keyboard.press("Escape");
}

// The settings panel — the one that rendered under the hotspots.
await page.locator(".sl-mark").click();
await shot("03-details");
await page.locator(".sl-close").click();

// The journal. It opens on the day's self-check the first time, so that has
// to be answered before the sky tab — and the case for keeping a journal —
// is on screen at all.
await page.locator('button[aria-label="Journal"]').click();
const selfCheck = page.getByRole("button", { name: /that's me today/i });
if (await selfCheck.count()) {
  await shot("05-journal-selfcheck");
  await selfCheck.click();
}
await shot("05-journal");
await page.locator('[aria-label="Close journal"]').click();

// The computer: the desktop first, which says what the program is, then the
// game itself.
const pc = page.locator('[aria-label="Play Star Check"]');
if (await pc.count()) {
  await pc.click();
  await shot("06-desktop");
  // The goal tracker, which is the other program on the machine.
  await page.getByRole("button", { name: /GOALS\.EXE/ }).click();
  await shot("06b-goals-empty");
  await page.getByRole("button", { name: /add a goal/i }).click();
  await shot("06c-goals-offer");
  const offer = page.locator(".sl-offer button");
  if (await offer.count()) {
    await offer.first().click();
    // Done, and then the note — which only exists once it is done.
    await page.locator(".sl-goal-tick").first().click();
    await shot("06d-goals-set");
  }
  // Set one at each horizon, so the astrology of the horizons is visible.
  for (const horizon of [/this month/i, /this year/i]) {
    await page.getByRole("button", { name: horizon }).click();
    await page.getByRole("button", { name: /add a goal/i }).click();
    const next = page.locator(".sl-offer button");
    if (await next.count()) await next.first().click();
  }
  await shot("06e-goals-year");
  await page.locator('.sl-sheet [aria-label="Close"]').click();

  await page.getByRole("button", { name: /STARCHECK\.EXE/ }).click();
  await shot("07-starcheck");

  /**
   * Play until it pays.
   *
   * Guessing gets a quarter of them and three wrong ends the run, so a hundred
   * points is not something a random hand reaches often — which is the reward
   * being earned rather than handed out, and exactly why this loop restarts
   * instead of giving up. The day's allowance persists across runs, so the
   * first payout anywhere in the loop is the thing being checked.
   */
  let shotReveal = false;
  let earnedShot = false;
  for (let click = 0; click < 90 && !earnedShot; click += 1) {
    const options = page.locator(".sl-sc-option");
    if (await options.count()) {
      await options.nth(click % 4).click();
      if (!shotReveal) {
        await shot("08-starcheck-reveal");
        shotReveal = true;
      }
      if (await page.locator(".sl-sc-earned").count()) {
        await shot("08b-starcheck-earned");
        earnedShot = true;
        break;
      }
    }

    const next = page.getByRole("button", { name: /next person|see how you did/i });
    if (await next.count()) {
      await next.click();
      continue;
    }
    // The run is over. Start another; the allowance is what limits this, not
    // the number of attempts.
    const again = page.getByRole("button", { name: /^again$/i });
    if (await again.count()) {
      if (!earnedShot && click > 40) await shot("08c-starcheck-over");
      await again.click();
      continue;
    }
    break;
  }

  const energyShown = await page.locator(".sl-value").first().innerText();
  console.log(
    `  ${earnedShot ? "paid out" : "no payout in 90 clicks"} — energy now ${energyShown.replace(/\s+/g, "")}`,
  );
  await page.locator('.sl-sheet [aria-label="Close"]').click();
  await page.locator('.sl-desktop [aria-label="Close"]').click();
} else {
  console.log("  (no Star Check target found on the desk)");
}

for (const room of ["kitchen", "bedroom"]) {
  await page.locator(".sl-nav-next").click();
  // Long enough for her to pick up whatever that room is for. The idle starts
  // on the first one-second tick after arriving, so a shot taken immediately
  // catches her standing with her arms down and proves nothing.
  await page.waitForSelector(".sl-char[data-doing]", { timeout: 8_000 }).catch(() => {
    console.log(`  (no idle activity in ${room} within 8s)`);
  });
  await shot(`04-${room}`);
}

/**
 * Asleep.
 *
 * The state that had never been looked at: she stood up in whatever room you
 * were in, the other two rooms carried on offering food and hobbies, and going
 * to bed changed nothing measurable. Worth two shots — where she is, and what
 * the rooms she is not in say for themselves.
 */
const toBed = page.locator(".sl-hotspot").first();
if (await toBed.count()) {
  await toBed.click({ force: true });
  await shot("09-bedroom-panel");

  // The one marked as the transition, not whichever action happens to be
  // first — five of the six are things you do in the state you are already in.
  const sleep = page.locator('.sl-do[data-transition="sleep"]');
  if (await sleep.count()) {
    await sleep.click();
    await page.waitForTimeout(700);

    // The day's closing lands on the way, which is the point of going to bed.
    const goodnight = page.getByRole("button", { name: /^sleep$/i });
    if (await goodnight.count()) {
      await shot("10-day-close");
      await goodnight.click();
    }
    // Shut the action panel, or the chevron on its side is hidden behind it.
    const shut = page.locator('.sl-bubble [aria-label="Close"]');
    if (await shut.count()) await shut.click();

    await shot("11-asleep");
    await page.locator(".sl-nav-prev").click();
    await shot("12-asleep-elsewhere");

    /**
     * Reopening onto a day that has already ended.
     *
     * The state the product owner hit: the closing came back on every open for
     * the rest of that day, because "seen" lived in the session and a fresh
     * session has no memory. Reloading here is the whole test — it must open
     * in the Bedroom, with her in bed, and with no sheet over it.
     */
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector(".sl-stage", { timeout: 15_000 });
    await page.waitForTimeout(900);
    await shot("13-reopened-asleep");
    const stuck = await page.locator('[aria-label="The end of the day"]').count();
    console.log(stuck ? "  !! the closing came back on reopen" : "  reopened clean, no closing");
  } else {
    console.log("  (no marked sleep transition in the bedroom bundle)");
  }
}

await browser.close();
