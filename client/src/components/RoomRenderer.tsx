/**
 * Star Life scene system — every room is an independent 1920×1080 landscape
 * game screen. Local 6×11 grids are derived directly from the supplied room
 * spreadsheets; windows are true cutouts so a supplied backdrop can show
 * through later. No generated background images are used here.
 */
import React from 'react';

export const ENVIRONMENTS = ['Caves', 'Markets', 'Kitchens', 'Mountains', 'Valleys', 'Shores'] as const;
export const ROOM_ORDER = ['hobby', 'kitchen', 'bedroom'] as const;

export type Environment = (typeof ENVIRONMENTS)[number];
export type Room = (typeof ROOM_ORDER)[number];

export type SceneTheme = {
  wall: string;
  wallDetail: string;
  floor: string;
  floorLine: string;
  wood: string;
  fabric: string;
  metal: string;
  mirror: string;
  exterior: string;
  exteriorAccent: string;
  chrome: string;
  chromeSoft: string;
  ink: string;
  night: string;
};

export const ENVIRONMENT_THEMES: Record<Environment, SceneTheme> = {
  Caves: {
    wall: '#294738', wallDetail: '#1f3a2d', floor: '#173124', floorLine: '#48664e',
    wood: '#775537', fabric: '#5d4673', metal: '#bb9654', mirror: '#8daeb0',
    exterior: '#466451', exteriorAccent: '#c3b86c', chrome: '#b78545', chromeSoft: '#e7cc93', ink: '#f8f1df', night: '#101a27',
  },
  Markets: {
    wall: '#f1eadc', wallDetail: '#ded0b6', floor: '#d3b88b', floorLine: '#ae875c',
    wood: '#c18452', fabric: '#d85d54', metal: '#207d80', mirror: '#90cbd4',
    exterior: '#78c6d1', exteriorAccent: '#f2ca58', chrome: '#cd644f', chromeSoft: '#f7d99c', ink: '#2e2520', night: '#202b3b',
  },
  Kitchens: {
    wall: '#d5a773', wallDetail: '#ba8555', floor: '#8d6740', floorLine: '#c3915c',
    wood: '#7b5738', fabric: '#75885a', metal: '#d3a65f', mirror: '#a9c8a1',
    exterior: '#85a56c', exteriorAccent: '#e6bf67', chrome: '#a95d38', chromeSoft: '#edd2a6', ink: '#2d2118', night: '#283426',
  },
  Mountains: {
    wall: '#e7ecec', wallDetail: '#c8d0d0', floor: '#aab4b6', floorLine: '#dbe1e0',
    wood: '#879697', fabric: '#7796ab', metal: '#aabdc6', mirror: '#a9d1e5',
    exterior: '#75a9c5', exteriorAccent: '#f0f5f3', chrome: '#607889', chromeSoft: '#dce7ea', ink: '#20313b', night: '#1b2a38',
  },
  Valleys: {
    wall: '#e4d5bd', wallDetail: '#cbb793', floor: '#a87b50', floorLine: '#d9bd8d',
    wood: '#7f5a3f', fabric: '#827852', metal: '#c59a4d', mirror: '#a6bfa5',
    exterior: '#779f75', exteriorAccent: '#e5c46c', chrome: '#a67d3e', chromeSoft: '#f1d89e', ink: '#33291e', night: '#26342b',
  },
  Shores: {
    wall: '#dce3e2', wallDetail: '#bbc8c7', floor: '#8aa3aa', floorLine: '#c6d8d8',
    wood: '#a97c68', fabric: '#668ca2', metal: '#c18478', mirror: '#9fd0df',
    exterior: '#5a9db6', exteriorAccent: '#e2b8a9', chrome: '#7a929e', chromeSoft: '#d6e1df', ink: '#20313a', night: '#182d40',
  },
};

export const ROOM_LABELS: Record<Room, string> = {
  hobby: 'Hobby Room',
  kitchen: 'Kitchen',
  bedroom: 'Bedroom',
};

const VIEW_WIDTH = 1920;
const VIEW_HEIGHT = 1080;
const GRID_COLUMNS = 6;
const GRID_ROWS = 11;
const CELL_W = VIEW_WIDTH / GRID_COLUMNS;
const CELL_H = VIEW_HEIGHT / GRID_ROWS;

type ObjectKind =
  | 'window'
  | 'shelf'
  | 'chair'
  | 'coffeeTable'
  | 'desk'
  | 'mirror'
  | 'cupboard'
  | 'stove'
  | 'oven'
  | 'sink'
  | 'fridge'
  | 'diningTable'
  | 'dressingTable'
  | 'sideTable'
  | 'bed'
  | 'dresser';

type GridObject = {
  id: string;
  kind: ObjectKind;
  column: number;
  row: number;
  columns: number;
  rows: number;
};

/*
 * Local grids: A–F map to columns 0–5 and spreadsheet rows map directly to
 * zero-indexed rows. Every room is scaled independently to a full 1920×1080
 * scene. These spans are the ones supplied in the three user screenshots.
 */
const ROOM_GRID: Record<Room, GridObject[]> = {
  hobby: [
    { id: 'hobby-window', kind: 'window', column: 0, row: 2, columns: 1, rows: 5 },
    { id: 'hobby-shelf', kind: 'shelf', column: 2, row: 2, columns: 1, rows: 3 },
    { id: 'hobby-chair', kind: 'chair', column: 1, row: 5, columns: 1, rows: 5 },
    { id: 'hobby-coffee-table', kind: 'coffeeTable', column: 2, row: 7, columns: 1, rows: 3 },
    { id: 'hobby-desk', kind: 'desk', column: 3, row: 5, columns: 2, rows: 5 },
    { id: 'hobby-mirror', kind: 'mirror', column: 5, row: 2, columns: 1, rows: 8 },
  ],
  kitchen: [
    { id: 'kitchen-cupboard', kind: 'cupboard', column: 0, row: 1, columns: 1, rows: 9 },
    { id: 'kitchen-stove', kind: 'stove', column: 1, row: 5, columns: 1, rows: 1 },
    { id: 'kitchen-oven', kind: 'oven', column: 1, row: 6, columns: 1, rows: 4 },
    { id: 'kitchen-window', kind: 'window', column: 2, row: 2, columns: 1, rows: 5 },
    { id: 'kitchen-sink', kind: 'sink', column: 2, row: 7, columns: 1, rows: 3 },
    { id: 'kitchen-fridge', kind: 'fridge', column: 3, row: 2, columns: 1, rows: 8 },
    { id: 'kitchen-chair', kind: 'chair', column: 4, row: 5, columns: 1, rows: 5 },
    { id: 'kitchen-table', kind: 'diningTable', column: 5, row: 4, columns: 1, rows: 6 },
  ],
  bedroom: [
    { id: 'bedroom-dressing-table', kind: 'dressingTable', column: 0, row: 4, columns: 1, rows: 6 },
    { id: 'bedroom-chair', kind: 'chair', column: 1, row: 5, columns: 1, rows: 5 },
    { id: 'bedroom-side-table', kind: 'sideTable', column: 2, row: 7, columns: 1, rows: 3 },
    { id: 'bedroom-bed', kind: 'bed', column: 3, row: 6, columns: 1, rows: 4 },
    { id: 'bedroom-window', kind: 'window', column: 4, row: 2, columns: 1, rows: 5 },
    { id: 'bedroom-dresser', kind: 'dresser', column: 5, row: 2, columns: 1, rows: 8 },
  ],
};

function getBox(item: GridObject) {
  return {
    x: item.column * CELL_W,
    y: item.row * CELL_H,
    width: item.columns * CELL_W,
    height: item.rows * CELL_H,
  };
}

function WindowFrame({ item, theme }: { item: GridObject; theme: SceneTheme }) {
  const { x, y, width, height } = getBox(item);
  const pad = 22;
  return (
    <g aria-label="Transparent window cutout">
      <rect
        x={x + pad}
        y={y + pad}
        width={width - pad * 2}
        height={height - pad * 2}
        rx={28}
        fill="none"
        stroke={theme.metal}
        strokeWidth={16}
      />
      <path
        d={`M ${x + width / 2} ${y + pad + 8} V ${y + height - pad - 8} M ${x + pad + 8} ${y + height / 2} H ${x + width - pad - 8}`}
        stroke={theme.metal}
        strokeWidth={8}
        opacity={0.85}
      />
      <rect
        x={x + pad + 18}
        y={y + pad + 18}
        width={width - (pad + 18) * 2}
        height={height - (pad + 18) * 2}
        rx={16}
        fill="none"
        stroke={theme.chromeSoft}
        strokeWidth={4}
        opacity={0.68}
      />
    </g>
  );
}

function FurnitureGraphic({ item, theme }: { item: GridObject; theme: SceneTheme }) {
  const { x, y, width, height } = getBox(item);
  const p = Math.max(10, Math.min(width, height) * 0.08);
  const darkWood = theme.wood;
  const soft = theme.fabric;
  const metal = theme.metal;
  const line = theme.wallDetail;
  const base = (children: React.ReactNode) => <g key={item.id} aria-label={item.kind}>{children}</g>;

  switch (item.kind) {
    case 'shelf':
      return base(
        <>
          <rect x={x + p} y={y + p} width={width - p * 2} height={height - p * 2} rx={18} fill={darkWood} />
          {[0.26, 0.52, 0.78].map((ratio) => <rect key={ratio} x={x + p * 1.65} y={y + height * ratio} width={width - p * 3.3} height={p * 0.42} rx={p} fill={metal} opacity={0.8} />)}
          {[0.2, 0.5, 0.78].map((ratio) => <circle key={ratio} cx={x + width * ratio} cy={y + height * 0.16} r={p * 0.45} fill={soft} />)}
        </>,
      );
    case 'chair':
      return base(
        <>
          <rect x={x + width * 0.24} y={y + height * 0.22} width={width * 0.52} height={height * 0.33} rx={p * 1.5} fill={soft} />
          <rect x={x + width * 0.2} y={y + height * 0.55} width={width * 0.6} height={height * 0.17} rx={p} fill={soft} />
          <path d={`M ${x + width * 0.29} ${y + height * 0.7} L ${x + width * 0.22} ${y + height * 0.96} M ${x + width * 0.71} ${y + height * 0.7} L ${x + width * 0.78} ${y + height * 0.96}`} stroke={darkWood} strokeWidth={p * 0.65} strokeLinecap="round" />
        </>,
      );
    case 'coffeeTable':
    case 'sideTable':
      return base(
        <>
          <ellipse cx={x + width / 2} cy={y + height * 0.38} rx={width * 0.38} ry={height * 0.16} fill={darkWood} />
          <path d={`M ${x + width * 0.34} ${y + height * 0.43} L ${x + width * 0.27} ${y + height * 0.88} M ${x + width * 0.66} ${y + height * 0.43} L ${x + width * 0.73} ${y + height * 0.88}`} stroke={darkWood} strokeWidth={p * 0.75} strokeLinecap="round" />
          <ellipse cx={x + width / 2} cy={y + height * 0.36} rx={width * 0.2} ry={height * 0.07} fill={metal} opacity={0.72} />
        </>,
      );
    case 'desk':
      return base(
        <>
          <rect x={x + p} y={y + height * 0.48} width={width - p * 2} height={height * 0.14} rx={p} fill={darkWood} />
          <path d={`M ${x + width * 0.15} ${y + height * 0.61} L ${x + width * 0.12} ${y + height * 0.93} M ${x + width * 0.85} ${y + height * 0.61} L ${x + width * 0.88} ${y + height * 0.93}`} stroke={darkWood} strokeWidth={p * 0.7} strokeLinecap="round" />
          <rect x={x + width * 0.43} y={y + height * 0.18} width={width * 0.25} height={height * 0.23} rx={p} fill={theme.mirror} stroke={metal} strokeWidth={p * 0.42} />
          <rect x={x + width * 0.11} y={y + height * 0.66} width={width * 0.19} height={height * 0.14} rx={p} fill={soft} />
          <path d={`M ${x + width * 0.15} ${y + height * 0.79} L ${x + width * 0.12} ${y + height * 0.94} M ${x + width * 0.27} ${y + height * 0.79} L ${x + width * 0.3} ${y + height * 0.94}`} stroke={darkWood} strokeWidth={p * 0.48} />
        </>,
      );
    case 'mirror':
      return base(
        <>
          <rect x={x + width * 0.18} y={y + p} width={width * 0.64} height={height - p * 2} rx={width * 0.18} fill={metal} />
          <rect x={x + width * 0.25} y={y + p * 1.7} width={width * 0.5} height={height - p * 3.4} rx={width * 0.14} fill={theme.mirror} />
          <path d={`M ${x + width * 0.36} ${y + height * 0.25} L ${x + width * 0.62} ${y + height * 0.14}`} stroke={theme.chromeSoft} strokeWidth={p * 0.45} opacity={0.8} />
        </>,
      );
    case 'cupboard':
    case 'dresser':
      return base(
        <>
          <rect x={x + p} y={y + p} width={width - p * 2} height={height - p * 2} rx={p * 1.2} fill={darkWood} />
          {[0.2, 0.42, 0.64, 0.82].map((ratio) => <rect key={ratio} x={x + p * 1.8} y={y + height * ratio} width={width - p * 3.6} height={p * 0.4} rx={p} fill={line} opacity={0.75} />)}
          {[0.31, 0.53, 0.75].map((ratio) => <circle key={ratio} cx={x + width * 0.5} cy={y + height * ratio} r={p * 0.42} fill={metal} />)}
        </>,
      );
    case 'stove':
      return base(
        <>
          <rect x={x + p} y={y + p} width={width - p * 2} height={height - p * 2} rx={p} fill={darkWood} />
          {[0.3, 0.7].map((ratio) => <circle key={ratio} cx={x + width * ratio} cy={y + height * 0.5} r={Math.min(width, height) * 0.18} fill={line} stroke={metal} strokeWidth={p * 0.36} />)}
        </>,
      );
    case 'oven':
      return base(
        <>
          <rect x={x + p} y={y + p} width={width - p * 2} height={height - p * 2} rx={p} fill={darkWood} />
          <rect x={x + width * 0.18} y={y + height * 0.32} width={width * 0.64} height={height * 0.45} rx={p} fill={line} stroke={metal} strokeWidth={p * 0.36} />
          {[0.28, 0.5, 0.72].map((ratio) => <circle key={ratio} cx={x + width * ratio} cy={y + height * 0.17} r={p * 0.4} fill={metal} />)}
        </>,
      );
    case 'sink':
      return base(
        <>
          <rect x={x + p} y={y + height * 0.38} width={width - p * 2} height={height * 0.42} rx={p} fill={darkWood} />
          <ellipse cx={x + width * 0.5} cy={y + height * 0.57} rx={width * 0.26} ry={height * 0.12} fill={theme.mirror} stroke={metal} strokeWidth={p * 0.38} />
          <path d={`M ${x + width * 0.5} ${y + height * 0.38} V ${y + height * 0.18} Q ${x + width * 0.5} ${y + height * 0.08} ${x + width * 0.64} ${y + height * 0.14} L ${x + width * 0.64} ${y + height * 0.32}`} fill="none" stroke={metal} strokeWidth={p * 0.55} strokeLinecap="round" />
        </>,
      );
    case 'fridge':
      return base(
        <>
          <rect x={x + p} y={y + p} width={width - p * 2} height={height - p * 2} rx={p * 1.3} fill={theme.wallDetail} stroke={metal} strokeWidth={p * 0.36} />
          <path d={`M ${x + p * 1.4} ${y + height * 0.43} H ${x + width - p * 1.4}`} stroke={metal} strokeWidth={p * 0.42} />
          <path d={`M ${x + width * 0.72} ${y + height * 0.12} V ${y + height * 0.36} M ${x + width * 0.72} ${y + height * 0.5} V ${y + height * 0.86}`} stroke={metal} strokeWidth={p * 0.42} strokeLinecap="round" />
        </>,
      );
    case 'diningTable':
      return base(
        <>
          <ellipse cx={x + width * 0.5} cy={y + height * 0.48} rx={width * 0.42} ry={height * 0.16} fill={darkWood} />
          <path d={`M ${x + width * 0.5} ${y + height * 0.57} V ${y + height * 0.86} M ${x + width * 0.28} ${y + height * 0.86} H ${x + width * 0.72}`} stroke={darkWood} strokeWidth={p * 0.75} strokeLinecap="round" />
          <circle cx={x + width * 0.5} cy={y + height * 0.45} r={Math.min(width, height) * 0.08} fill={metal} />
        </>,
      );
    case 'dressingTable':
      return base(
        <>
          <rect x={x + width * 0.23} y={y + height * 0.08} width={width * 0.54} height={height * 0.31} rx={p * 1.2} fill={theme.mirror} stroke={metal} strokeWidth={p * 0.42} />
          <rect x={x + p} y={y + height * 0.51} width={width - p * 2} height={height * 0.16} rx={p} fill={darkWood} />
          <path d={`M ${x + width * 0.16} ${y + height * 0.67} L ${x + width * 0.1} ${y + height * 0.92} M ${x + width * 0.84} ${y + height * 0.67} L ${x + width * 0.9} ${y + height * 0.92}`} stroke={darkWood} strokeWidth={p * 0.6} strokeLinecap="round" />
        </>,
      );
    case 'bed':
      return base(
        <>
          <rect x={x + p} y={y + height * 0.36} width={width - p * 2} height={height * 0.46} rx={p * 1.4} fill={soft} />
          <rect x={x + width * 0.08} y={y + height * 0.22} width={width * 0.84} height={height * 0.2} rx={p} fill={theme.chromeSoft} />
          <rect x={x + width * 0.13} y={y + height * 0.25} width={width * 0.3} height={height * 0.12} rx={p} fill={theme.mirror} opacity={0.85} />
          <path d={`M ${x + width * 0.16} ${y + height * 0.8} L ${x + width * 0.12} ${y + height * 0.94} M ${x + width * 0.84} ${y + height * 0.8} L ${x + width * 0.88} ${y + height * 0.94}`} stroke={darkWood} strokeWidth={p * 0.7} strokeLinecap="round" />
        </>,
      );
    default:
      return null;
  }
}

function ExteriorFallback({ theme }: { theme: SceneTheme }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill={theme.exterior} />
      <circle cx="1470" cy="174" r="106" fill={theme.exteriorAccent} opacity={0.9} />
      <path d={`M 0 650 L 250 470 L 490 650 L 730 435 L 960 650 L 1240 455 L 1510 650 L 1780 450 L ${VIEW_WIDTH} 620 V ${VIEW_HEIGHT} H 0 Z`} fill={theme.wallDetail} opacity={0.55} />
      <path d={`M 0 760 C 280 690 430 825 700 750 S 1220 820 1500 730 S 1770 790 ${VIEW_WIDTH} 710 V ${VIEW_HEIGHT} H 0 Z`} fill={theme.floor} opacity={0.52} />
    </svg>
  );
}

export interface RoomRendererProps {
  environment: Environment;
  isNight: boolean;
  currentRoom: Room;
  /** Future optional user-supplied image, which will sit behind true window apertures. */
  backdropUrl?: string;
}

export function RoomRenderer({ environment, isNight, currentRoom, backdropUrl }: RoomRendererProps) {
  const theme = ENVIRONMENT_THEMES[environment];
  const objects = ROOM_GRID[currentRoom];
  const windows = objects.filter((item) => item.kind === 'window');
  const maskId = `wall-cutout-${environment}-${currentRoom}`;

  return (
    <div
      data-scene={`${environment}-${currentRoom}`}
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: theme.exterior, backgroundImage: backdropUrl ? `url(${backdropUrl})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {!backdropUrl && <div className="absolute inset-0"><ExteriorFallback theme={theme} /></div>}
      <svg
        width={VIEW_WIDTH}
        height={VIEW_HEIGHT}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        className="relative block h-full w-full"
        role="img"
        aria-label={`${environment} ${ROOM_LABELS[currentRoom]} full-screen room scene`}
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <rect x="0" y="0" width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="white" />
            {windows.map((item) => {
              const { x, y, width, height } = getBox(item);
              return <rect key={item.id} x={x + 22} y={y + 22} width={width - 44} height={height - 44} rx="28" fill="black" />;
            })}
          </mask>
          <pattern id={`wall-texture-${environment}`} width="84" height="84" patternUnits="userSpaceOnUse">
            <path d="M 0 72 H 84 M 14 0 V 84" stroke={theme.wallDetail} strokeWidth="4" opacity="0.18" />
          </pattern>
        </defs>

        {/* Full room wall, with genuine transparent apertures punched out for windows. */}
        <rect x="0" y="0" width={VIEW_WIDTH} height={VIEW_HEIGHT} fill={theme.wall} mask={`url(#${maskId})`} />
        <rect x="0" y="0" width={VIEW_WIDTH} height={VIEW_HEIGHT * 0.76} fill={`url(#wall-texture-${environment})`} mask={`url(#${maskId})`} />
        <rect x="0" y={VIEW_HEIGHT * 0.76} width={VIEW_WIDTH} height={VIEW_HEIGHT * 0.24} fill={theme.floor} />
        <path d={`M 0 ${VIEW_HEIGHT * 0.76} H ${VIEW_WIDTH}`} stroke={theme.floorLine} strokeWidth="15" />
        {[0.1, 0.28, 0.46, 0.64, 0.82].map((ratio) => <path key={ratio} d={`M ${VIEW_WIDTH * ratio} ${VIEW_HEIGHT * 0.77} L ${VIEW_WIDTH * (ratio + 0.08)} ${VIEW_HEIGHT}`} stroke={theme.floorLine} strokeWidth="8" opacity="0.45" />)}

        {windows.map((item) => <WindowFrame key={item.id} item={item} theme={theme} />)}
        {objects.filter((item) => item.kind !== 'window').map((item) => <FurnitureGraphic key={item.id} item={item} theme={theme} />)}

        {isNight && <rect x="0" y="0" width={VIEW_WIDTH} height={VIEW_HEIGHT} fill={theme.night} opacity="0.52" pointerEvents="none" />}
      </svg>
    </div>
  );
}
