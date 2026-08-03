import { useState, useEffect } from 'react';

export default function Home() {
  const [environment, setEnvironment] = useState<'Caves' | 'Markets' | 'Kitchens' | 'Mountains' | 'Valleys' | 'Shores'>('Caves');
  const [isNight, setIsNight] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<'hobby' | 'kitchen' | 'bedroom'>('hobby');
  const [mindValue] = useState(75);
  const [bodyValue] = useState(60);
  const [soulValue] = useState(85);
  const [rahuKetuBalance] = useState(65);
  
  const MAX_ENERGY = 11;
  const RECHARGE_TIME = 300;
  const [currentEnergy, setCurrentEnergy] = useState(8);
  const [secondsUntilRecharge, setSecondsUntilRecharge] = useState(120);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsUntilRecharge((prev) => {
        if (prev <= 1) {
          if (currentEnergy < MAX_ENERGY) {
            setCurrentEnergy((e) => Math.min(e + 1, MAX_ENERGY));
            return RECHARGE_TIME;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentEnergy]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sceneUrls: Record<string, Record<string, string>> = {
    Caves: {
      day: '/manus-storage/SCENE_CAVES_DAY_PIXELLOCK_5e435504.png',
      night: '/manus-storage/SCENE_CAVES_NIGHT_PIXELLOCK_f68c07f7.png',
    },
    Markets: {
      day: '/manus-storage/SCENE_MARKETS_DAY_PIXELLOCK_d17a12d0.png',
      night: '/manus-storage/SCENE_MARKETS_NIGHT_PIXELLOCK_cc644681.png',
    },
    Kitchens: {
      day: '/manus-storage/SCENE_KITCHENS_DAY_PIXELLOCK_ae0692dd.png',
      night: '/manus-storage/SCENE_KITCHENS_NIGHT_PIXELLOCK_0b4ef75a.png',
    },
    Mountains: {
      day: '/manus-storage/SCENE_MOUNTAINS_DAY_PIXELLOCK_06077c99.png',
      night: '/manus-storage/SCENE_MOUNTAINS_NIGHT_PIXELLOCK_1329c2dc.png',
    },
    Valleys: {
      day: '/manus-storage/SCENE_VALLEYS_DAY_PIXELLOCK_797f17f5.png',
      night: '/manus-storage/SCENE_VALLEYS_NIGHT_PIXELLOCK_d6dd5fa0.png',
    },
    Shores: {
      day: '/manus-storage/SCENE_SHORES_DAY_PIXELLOCK_3df969e2.png',
      night: '/manus-storage/SCENE_SHORES_NIGHT_PIXELLOCK_c4fa71e7.png',
    },
  };

  const actionButtons = [
    { label: 'Meditate', x: '20%', y: '65%', room: 'hobby' },
    { label: 'Journal', x: '35%', y: '70%', room: 'hobby' },
    { label: 'Read', x: '50%', y: '65%', room: 'hobby' },
    { label: 'Reflect', x: '65%', y: '70%', room: 'hobby' },
    { label: 'Listen Music', x: '30%', y: '80%', room: 'hobby' },
    { label: 'Arrange Space', x: '60%', y: '80%', room: 'hobby' },
    { label: 'Grab Snack', x: '50%', y: '65%', room: 'kitchen' },
    { label: 'Cook', x: '55%', y: '72%', room: 'kitchen' },
    { label: 'Make Tea', x: '65%', y: '65%', room: 'kitchen' },
    { label: 'Eat', x: '75%', y: '72%', room: 'kitchen' },
    { label: 'Prep Meal', x: '52%', y: '80%', room: 'kitchen' },
    { label: 'Clean Up', x: '68%', y: '80%', room: 'kitchen' },
    { label: 'Sleep', x: '65%', y: '68%', room: 'bedroom' },
    { label: 'Rest', x: '75%', y: '72%', room: 'bedroom' },
    { label: 'Dress', x: '80%', y: '65%', room: 'bedroom' },
    { label: 'Relax', x: '85%', y: '72%', room: 'bedroom' },
    { label: 'Dream', x: '70%', y: '80%', room: 'bedroom' },
    { label: 'Refresh', x: '82%', y: '80%', room: 'bedroom' },
  ];

  const roomOrder = ['hobby', 'kitchen', 'bedroom'];
  const currentRoomIndex = roomOrder.indexOf(currentRoom);
  const sceneUrl = sceneUrls[environment][isNight ? 'night' : 'day'];

  const handleRoomNav = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentRoomIndex > 0) {
      setCurrentRoom(roomOrder[currentRoomIndex - 1] as any);
    } else if (direction === 'right' && currentRoomIndex < roomOrder.length - 1) {
      setCurrentRoom(roomOrder[currentRoomIndex + 1] as any);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Top Bar - Kim K Game Style */}
      <header className="bg-gradient-to-r from-cyan-500 via-teal-500 to-cyan-600 h-12 px-4 flex items-center justify-between z-50 shadow-lg">
        {/* Left: Energy Bar */}
        <div className="flex items-center gap-2">
          <span className="text-xl">⚡</span>
          <div className="w-32 h-4 bg-black/30 rounded-full border border-white/40 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-300 to-cyan-200 transition-all duration-300"
              style={{ width: `${(currentEnergy / MAX_ENERGY) * 100}%` }}
            />
          </div>
          <span className="text-white font-bold text-sm">{currentEnergy}/{MAX_ENERGY}</span>
        </div>

        {/* Center: Environment Selector */}
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value as any)}
          className="px-2 py-1 rounded text-xs font-bold bg-black/30 border border-white/40 text-white hover:bg-black/50 transition-colors"
        >
          <option value="Caves">Caves</option>
          <option value="Markets">Markets</option>
          <option value="Kitchens">Kitchens</option>
          <option value="Mountains">Mountains</option>
          <option value="Valleys">Valleys</option>
          <option value="Shores">Shores</option>
        </select>

        {/* Right: Day/Night Toggle */}
        <button
          onClick={() => setIsNight(!isNight)}
          className="px-2 py-1 rounded text-xs font-bold bg-black/30 border border-white/40 text-white hover:bg-black/50 transition-colors"
        >
          {isNight ? '🌙' : '☀️'}
        </button>
      </header>

      {/* Main Scene */}
      <main className="flex-1 relative overflow-hidden bg-gray-900">
        <div className="relative w-full h-full overflow-hidden">
          <img
            src={sceneUrl}
            alt={`${environment} ${isNight ? 'night' : 'day'}`}
            className="absolute top-0 left-0 h-full"
            style={{
              width: '5760px',
              height: '100%',
              transform: `translateX(calc(-${currentRoomIndex * 1920}px))`,
              transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          />
        </div>

        {/* Action Buttons */}
        <div className="absolute inset-0 pointer-events-none">
          {actionButtons
            .filter((btn) => btn.room === currentRoom)
            .map((btn, idx) => (
              <button
                key={idx}
                className="absolute px-2 py-1 rounded text-xs font-bold bg-cyan-500/60 border border-cyan-300 text-white hover:bg-cyan-500/80 transition-all pointer-events-auto group shadow-lg"
                style={{
                  left: btn.x,
                  top: btn.y,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {btn.label}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded bg-black/70 border border-cyan-300 text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-auto">
                  Why: Your chart
                </div>
              </button>
            ))}
        </div>

        {/* Stats - Top Right */}
        <div className="absolute top-16 right-4 flex gap-2 z-30 pointer-events-none">
          <div className="flex flex-col items-center gap-1 bg-black/40 px-2 py-1 rounded border border-cyan-300/50">
            <span className="text-lg">🧠</span>
            <span className="text-xs font-bold text-cyan-300">{mindValue}</span>
          </div>
          <div className="flex flex-col items-center gap-1 bg-black/40 px-2 py-1 rounded border border-cyan-300/50">
            <span className="text-lg">💪</span>
            <span className="text-xs font-bold text-cyan-300">{bodyValue}</span>
          </div>
          <div className="flex flex-col items-center gap-1 bg-black/40 px-2 py-1 rounded border border-cyan-300/50">
            <span className="text-lg">❤️</span>
            <span className="text-xs font-bold text-cyan-300">{soulValue}</span>
          </div>
        </div>

        {/* Rahu/Ketu Bar - Bottom Center */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="flex items-center gap-2 bg-black/50 px-4 py-2 rounded-lg border border-cyan-300/50">
            <span className="text-lg font-bold text-cyan-300">☋</span>
            <div className="w-40 h-3 bg-black/50 rounded-full border border-cyan-300/40 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-cyan-300 transition-all duration-300"
                style={{
                  width: `${rahuKetuBalance}%`,
                }}
              />
            </div>
            <span className="text-lg font-bold text-cyan-300">☊</span>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={() => handleRoomNav('left')}
          disabled={currentRoomIndex === 0}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto text-4xl font-bold text-cyan-300 drop-shadow-lg"
        >
          ‹
        </button>
        <button
          onClick={() => handleRoomNav('right')}
          disabled={currentRoomIndex === roomOrder.length - 1}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto text-4xl font-bold text-cyan-300 drop-shadow-lg"
        >
          ›
        </button>
      </main>
    </div>
  );
}
