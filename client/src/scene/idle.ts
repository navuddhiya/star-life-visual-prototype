/**
 * What she does while nothing is happening.
 *
 * The first version of this swayed the whole figure by a pixel and a half. It
 * was correct and it was invisible — the product owner's read was "seems too
 * subtle now", and the fix is not a bigger sway. Standing still more
 * emphatically is still standing still. She should be *doing* something the
 * room is for: stirring a pot in the Kitchen, sketching at the Hobby desk,
 * folding something in the Bedroom.
 *
 * So an idle is a pose plus a thing in her hand. Poses are computed here as
 * plain geometry rather than as CSS rotations, because rotating an SVG group
 * about a joint means fighting `transform-box`, and the pose is a fact worth
 * being able to test. The small continuous movement on top is a `translate`
 * loop, which is the one transform that does not care where its origin is.
 *
 * None of it rewards anything. AGENTS.md forbids reward loops, and this is
 * scenery — she is keeping herself company, not earning.
 */

/** What she is holding. Drawn at the hand. */
export type IdleProp = "mug" | "book" | "pencil" | "spoon" | "cloth" | "brush";

/** Degrees from hanging straight down. Positive swings the hand inward. */
export interface ArmPose {
  upper: number;
  fore: number;
}

export interface Pose {
  /** Her left, on screen right. The near arm, and the one that holds things. */
  near: ArmPose;
  far: ArmPose;
}

export interface IdleActivity {
  id: string;
  /** Said aloud to a screen reader, so the motion is never decoration only. */
  label: string;
  pose: Pose;
  /** Which hand the prop is in, if there is one. */
  prop: IdleProp | null;
  propIn: "near" | "far";
  /** The small continuous movement, as a class in the stylesheet. */
  motion: "stir" | "sketch" | "read" | "sip" | "fold" | "settle";
  /** How long she stays with it. */
  seconds: number;
}

/**
 * The five poses everything is built from.
 *
 * These are not guessed. Each was solved backwards from where the hand needed
 * to be — two-link inverse kinematics, by hand, once — because guessing angles
 * put the mug across her chest and the stretch off the side of the box. The
 * elbow goes *outward* on every raised pose, which is why the numbers are
 * negative: with the elbow tucked in, the forearm is too short to reach a face
 * that sits above the shoulder.
 */

/** Holding something at chest height in one hand. Hand near (58, 100). */
const holding: Pose = { near: { upper: -34, fore: 137 }, far: { upper: 4, fore: 8 } };

/** Both hands up in front, the way you hold a book. Hands near (56, 96). */
const bothUp: Pose = { near: { upper: -24, fore: 142 }, far: { upper: -24, fore: 142 } };

/** One hand at the mouth. Hand near (58, 58), which is beside the chin. */
const toFace: Pose = { near: { upper: -144, fore: -125 }, far: { upper: 3, fore: 6 } };

/**
 * Working at a worktop or a desk. Elbow winged out, hand near (66, 122).
 *
 * Out at the edge of the body rather than in front of the stomach, which is
 * where it landed first — a prop wholly inside her silhouette reads as being
 * clutched rather than used.
 */
const atSurface: Pose = { near: { upper: -39, fore: 89 }, far: { upper: -14, fore: 52 } };

/** Both arms up and out, hands above the head. */
const openUp: Pose = { near: { upper: -155, fore: -25 }, far: { upper: -155, fore: -25 } };

const HOBBY: IdleActivity[] = [
  {
    id: "sketching",
    label: "sketching",
    pose: atSurface,
    prop: "pencil",
    propIn: "near",
    motion: "sketch",
    seconds: 14,
  },
  {
    id: "reading",
    label: "reading",
    pose: bothUp,
    prop: "book",
    propIn: "near",
    motion: "read",
    seconds: 18,
  },
  {
    id: "stretching",
    label: "stretching",
    pose: openUp,
    prop: null,
    propIn: "near",
    motion: "settle",
    seconds: 6,
  },
];

const KITCHEN: IdleActivity[] = [
  {
    id: "stirring",
    label: "stirring something",
    pose: atSurface,
    prop: "spoon",
    propIn: "near",
    motion: "stir",
    seconds: 15,
  },
  {
    id: "sipping",
    label: "having a drink",
    pose: toFace,
    prop: "mug",
    propIn: "near",
    motion: "sip",
    seconds: 12,
  },
  {
    id: "wiping",
    label: "wiping down",
    pose: atSurface,
    prop: "cloth",
    propIn: "near",
    motion: "sketch",
    seconds: 10,
  },
];

const BEDROOM: IdleActivity[] = [
  {
    id: "folding",
    label: "folding something",
    pose: bothUp,
    prop: "cloth",
    propIn: "near",
    motion: "fold",
    seconds: 14,
  },
  {
    id: "brushing",
    label: "brushing her hair",
    pose: toFace,
    prop: "brush",
    propIn: "near",
    motion: "sip",
    seconds: 12,
  },
  {
    id: "warming",
    label: "warming her hands",
    pose: holding,
    prop: "mug",
    propIn: "near",
    motion: "settle",
    seconds: 16,
  },
];

export const IDLE_BY_ROOM: Record<string, IdleActivity[]> = {
  hobby: HOBBY,
  kitchen: KITCHEN,
  bedroom: BEDROOM,
};

/** She stands about between activities, so a room is not a loop of business. */
export const REST_SECONDS = 9;

/**
 * What she is doing, this many seconds into being left alone.
 *
 * A pure function of elapsed time rather than a random pick, so a test can walk
 * the whole cycle and the same second always shows the same thing.
 */
export function idleAt(room: string, seconds: number): IdleActivity | null {
  const list = IDLE_BY_ROOM[room];
  if (!list || list.length === 0 || seconds < 0) return null;

  const cycle = list.reduce((sum, item) => sum + item.seconds + REST_SECONDS, 0);
  let t = seconds % cycle;
  for (const item of list) {
    if (t < item.seconds) return item;
    t -= item.seconds;
    if (t < REST_SECONDS) return null;
    t -= REST_SECONDS;
  }
  return null;
}

/** How long one full round of a room's activities takes. */
export function cycleSeconds(room: string): number {
  const list = IDLE_BY_ROOM[room];
  if (!list) return 0;
  return list.reduce((sum, item) => sum + item.seconds + REST_SECONDS, 0);
}

export interface ArmGeometry {
  /** Shoulder, elbow, wrist — the three points the two capsules run between. */
  shoulder: { x: number; y: number };
  elbow: { x: number; y: number };
  hand: { x: number; y: number };
}

/**
 * Where an arm's joints land for a given pose.
 *
 * Two segments with a hinge, because a rigid arm cannot put a hand near a face:
 * swung far enough to raise the hand, it sweeps it out past the body instead.
 * That is why the mug used to end up in mid-air beside her.
 */
export function armGeometry(
  shoulderX: number,
  shoulderY: number,
  length: number,
  pose: ArmPose,
  /** 1 for the arm on screen right, -1 for the one on screen left. */
  side: 1 | -1,
): ArmGeometry {
  const upperLength = length * 0.52;
  const foreLength = length * 0.48;
  const rad = (deg: number) => (deg * Math.PI) / 180;

  // Hanging straight down is (0, 1); the angle swings the hand inward.
  const step = (from: { x: number; y: number }, degrees: number, run: number) => ({
    x: from.x - side * Math.sin(rad(degrees)) * run,
    y: from.y + Math.cos(rad(degrees)) * run,
  });

  const shoulder = { x: shoulderX, y: shoulderY };
  const elbow = step(shoulder, pose.upper, upperLength);
  const hand = step(elbow, pose.upper + pose.fore, foreLength);
  return { shoulder, elbow, hand };
}

/** The length of an arm, from the shoulder to the wrist. */
export const ARM_LENGTH = 56;
