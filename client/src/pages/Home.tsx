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
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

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

  const [secondsUntilRecharge, setSecondsUntilRecharge] = useState(120);

  const sceneUrls: Record<string, Record<string, string>> = {
    Caves: {
      day: '/manus-storage/SCENE_CAVES_DAY_REGEN_83ee3fbf.png',
      night: '/manus-storage/SCENE_CAVES_NIGHT_REGEN_23f554ba.png',
    },
    Markets: {
      day: '/manus-storage/SCENE_MARKETS_DAY_REGEN_ee245298.png',
      night: '/manus-storage/SCENE_MARKETS_NIGHT_REGEN_2197c0a3.png',
    },
    Kitchens: {
      day: '/manus-storage/SCENE_KITCHENS_DAY_REGEN_84b08e93.png',
      night: '/manus-storage/SCENE_KITCHENS_NIGHT_REGEN_8dbab674.png',
    },
    Mountains: {
      day: '/manus-storage/SCENE_MOUNTAINS_DAY_REGEN_8d28157f.png',
      night: '/manus-storage/SCENE_MOUNTAINS_NIGHT_REGEN_bcb4112e.png',
    },
    Valleys: {
      day: '/manus-storage/SCENE_VALLEYS_DAY_REGEN_8bdb134a.png',
      night: '/manus-storage/SCENE_VALLEYS_NIGHT_REGEN_e61544df.png',
    },
    Shores: {
      day: '/manus-storage/SCENE_SHORES_DAY_REGEN_5f812220.png',
      night: '/manus-storage/SCENE_SHORES_NIGHT_REGEN_a372bfea.png',
    },
  };

  const hotspots = [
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

  const handleHotspotClick = (action: string) => {
    setSelectedAction(action);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col overflow-hidden" style={{ fontFamily: "'Fredoka', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&display=swap');
      `}</style>

      {/* Top Bar - Solid Colors */}
      <header className="bg-slate-800 h-12 px-4 flex items-center justify-between z-50 border-b border-slate-700">
        {/* Left: Energy Bar */}
        <div className="flex items-center gap-2">
          <span className="text-lg">⚡</span>
          <div className="w-32 h-4 bg-slate-700 rounded-full border border-slate-600 overflow-hidden">
            <div
              className="h-full bg-teal-500 transition-all duration-300"
              style={{ width: `${(currentEnergy / MAX_ENERGY) * 100}%` }}
            />
          </div>
          <span className="text-slate-200 font-bold text-sm">{currentEnergy}/{MAX_ENERGY}</span>
        </div>

        {/* Center: Environment Selector */}
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value as any)}
          className="px-2 py-1 rounded text-xs font-bold bg-slate-700 border border-slate-600 text-slate-100 hover:bg-slate-600 transition-colors"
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
          className="px-2 py-1 rounded text-xs font-bold bg-slate-700 border border-slate-600 text-slate-100 hover:bg-slate-600 transition-colors"
        >
          {isNight ? '🌙' : '☀️'}
        </button>
      </header>

      {/* Main Scene */}
      <main className="flex-1 relative overflow-hidden bg-slate-900">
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

        {/* Sophisticated Circular Hotspot Buttons */}
        <div className="absolute inset-0 pointer-events-none">
          {hotspots
            .filter((h) => h.room === currentRoom)
            .map((hotspot, idx) => (
              <button
                key={idx}
                onClick={() => handleHotspotClick(hotspot.label)}
                className="absolute w-16 h-16 rounded-full pointer-events-auto group transition-all hover:scale-110 active:scale-95"
                style={{
                  left: hotspot.x,
                  top: hotspot.y,
                  transform: 'translate(-50%, -50%)',
                  background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), transparent), radial-gradient(circle, #0d9488 0%, #0d9488 100%)',
                  border: '2px solid rgba(255,255,255,0.3)',
                  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.2), 0 8px 16px rgba(0,0,0,0.3)',
                }}
                title={hotspot.label}
              >
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-auto">
                  {hotspot.label}
                </div>
              </button>
            ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={() => handleRoomNav('left')}
          disabled={currentRoomIndex === 0}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto text-4xl font-bold text-teal-500 drop-shadow-lg"
        >
          ‹
        </button>
        <button
          onClick={() => handleRoomNav('right')}
          disabled={currentRoomIndex === roomOrder.length - 1}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto text-4xl font-bold text-teal-500 drop-shadow-lg"
        >
          ›
        </button>
      </main>

      {/* Bottom Action Bar - Solid Colors */}
      <footer className="bg-slate-800 h-16 px-4 flex items-center justify-between z-50 border-t border-slate-700">
        {/* Left: Stats Display */}
        <div className="flex gap-3">
          <div className="flex items-center gap-1 bg-slate-700 px-2 py-1 rounded border border-slate-600">
            <span className="text-sm font-bold text-teal-400">🧠 {mindValue}</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-700 px-2 py-1 rounded border border-slate-600">
            <span className="text-sm font-bold text-teal-400">💪 {bodyValue}</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-700 px-2 py-1 rounded border border-slate-600">
            <span className="text-sm font-bold text-teal-400">❤️ {soulValue}</span>
          </div>
        </div>

        {/* Center: Rahu/Ketu Balance */}
        <div className="flex items-center gap-2 bg-slate-700 px-3 py-1 rounded border border-slate-600">
          <span className="text-sm font-bold text-teal-400">☋</span>
          <div className="w-32 h-2 bg-slate-600 rounded-full border border-slate-500 overflow-hidden">
            <div
              className="h-full bg-teal-500 transition-all duration-300"
              style={{
                width: `${rahuKetuBalance}%`,
              }}
            />
          </div>
          <span className="text-sm font-bold text-teal-400">☊</span>
        </div>

        {/* Right: Action Info */}
        <div className="text-right">
          {selectedAction ? (
            <div className="text-xs font-bold text-slate-200">
              <div>{selectedAction}</div>
              <div className="text-teal-400">-1 Energy</div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Tap a hotspot</div>
          )}
        </div>
      </footer>
    </div>
  );
}
