/**
 * What is actually at each station.
 *
 * The content was written without this. It knew which station an action was
 * assigned to but not what was there, so 93% of titles name nothing you can
 * see at the hotspot you tapped — the armchair has 55 actions and not one of
 * them mentions a chair, a cushion or a blanket.
 *
 * Shared between the writing guide and the audit so both mean the same thing
 * by "the fridge". The nouns come from what `furniture.tsx` actually draws;
 * if a piece gains a detail, it belongs here too.
 */

export interface StationVocabulary {
  /** Human name, for the guide. */
  label: string;
  /** Nouns visible at the station. A title should be able to use one. */
  nouns: string[];
  /** Things a person can physically do there. */
  verbs: string[];
}

export const STATION_VOCABULARY: Record<string, StationVocabulary> = {
  window: {
    label: "Window",
    nouns: ["window", "curtain", "sill", "glass", "light", "sky", "view", "street", "distance", "outside", "far", "horizon", "roof", "rooftop"],
    verbs: ["open", "close", "draw", "wipe", "lean", "watch", "air", "look", "stand"],
  },
  sofa_chair: {
    label: "Armchair",
    nouns: ["chair", "cushion", "blanket", "throw", "armrest", "seat", "feet", "hands", "lamp", "song", "book", "window", "wall", "dark"],
    verbs: ["sit", "sink", "curl", "wrap", "lean", "plump", "straighten"],
  },
  hobby_shelf: {
    label: "Shelves",
    nouns: ["shelf", "book", "spine", "plant", "row", "pot", "photograph", "photo", "frame", "leaf", "project"],
    verbs: ["pull", "shelve", "reorder", "dust", "water", "pick", "reread", "prune"],
  },
  desk: {
    label: "Desk",
    nouns: ["desk", "journal", "page", "pen", "lamp", "list", "drawer"],
    verbs: ["write", "list", "draft", "sketch", "clear", "sharpen", "close"],
  },
  mirror: {
    label: "Mirror",
    nouns: ["mirror", "reflection", "glass", "face", "eyes", "smile", "shoulders", "yourself"],
    verbs: ["look", "meet", "wipe", "stand", "practise", "say", "aloud"],
  },
  snack_cupboard: {
    label: "Cupboard",
    nouns: ["cupboard", "jar", "tin", "packet", "shelf", "door"],
    verbs: ["open", "sort", "restock", "reach", "check", "throw out"],
  },
  stovetop: {
    label: "Hob and oven",
    nouns: ["pot", "pan", "hob", "steam", "lid", "oven", "heat"],
    verbs: ["boil", "simmer", "stir", "season", "cover", "warm", "bake"],
  },
  sink: {
    label: "Sink",
    nouns: ["sink", "tap", "water", "bowl", "cup", "cloth"],
    verbs: ["rinse", "wash", "fill", "scrub", "wring", "drink"],
  },
  fridge: {
    label: "Fridge",
    nouns: ["fridge", "door", "shelf", "jar", "milk", "leftovers"],
    verbs: ["open", "check", "clear", "pour", "take", "put back"],
  },
  dining_table: {
    label: "Dining table",
    nouns: ["table", "plate", "chair", "cloth", "setting", "meal"],
    verbs: ["lay", "sit", "eat", "clear", "wipe", "set"],
  },
  fruit_bowl: {
    label: "Fruit bowl",
    nouns: ["bowl", "fruit", "berry", "apple", "peel", "stem"],
    verbs: ["pick", "eat", "peel", "wash", "refill", "taste"],
  },
  bed: {
    label: "Bed",
    nouns: ["bed", "pillow", "duvet", "sheet", "cover", "edge"],
    verbs: ["make", "turn", "smooth", "lie", "sit", "pull back", "get up"],
  },
  dressing_table: {
    label: "Dressing table",
    nouns: ["bottle", "brush", "comb", "drawer", "surface"],
    verbs: ["brush", "oil", "tidy", "sit", "sort", "put away"],
  },
  nightstand: {
    label: "Nightstand",
    nouns: ["lamp", "book", "glass", "drawer", "bedside"],
    verbs: ["switch", "fill", "put down", "reach", "clear"],
  },
  closet: {
    label: "Wardrobe",
    nouns: ["wardrobe", "hanger", "drawer", "clothes", "shelf"],
    verbs: ["fold", "hang", "choose", "sort", "clear out"],
  },
  floor: {
    label: "Open floor",
    nouns: ["floor", "rug", "room", "space"],
    verbs: ["stretch", "stand", "pace", "reach", "roll", "balance"],
  },
};
