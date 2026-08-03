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

  const sceneUrls: Record<string, Record<string, string>> = {
    Caves: {
      day: '/manus-storage/SCENE_CAVES_DAY_FINAL_39a90a75.png',
      night: '/manus-storage/SCENE_CAVES_NIGHT_FINAL_0fe6c3b2.png',
    },
    Markets: {
      day: '/manus-storage/SCENE_MARKETS_DAY_FINAL_6dff336e.png',
      night: '/manus-storage/SCENE_MARKETS_NIGHT_FINAL_50edaf19.png',
    },
    Kitchens: {
      day: '/manus-storage/SCENE_KITCHENS_DAY_FINAL_bd9d9a3d.png',
      night: '/manus-storage/SCENE_KITCHENS_NIGHT_FINAL_89fb2def.png',
    },
    Mountains: {
      day: '/manus-storage/SCENE_MOUNTAINS_DAY_FINAL_66390371.png',
      night: '/manus-storage/SCENE_MOUNTAINS_NIGHT_FINAL_e13832e8.png',
    },
    Valleys: {
      day: '/manus-storage/SCENE_VALLEYS_DAY_FINAL_d84518bd.png',
      night: '/manus-storage/SCENE_VALLEYS_NIGHT_FINAL_658726c6.png',
    },
    Shores: {
      day: '/manus-storage/SCENE_SHORES_DAY_FINAL_44b3451e.png',
      night: '/manus-storage/SCENE_SHORES_NIGHT_FINAL_1773d1a2.png',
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
    <div className="min-h-screen bg-gray-900 flex flex-col overflow-hidden font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&display=swap');
        body { font-family: 'Fredoka', sans-serif; }
      `}</style>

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
          <span className="text-white font-bold text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>{currentEnergy}/{MAX_ENERGY}</span>
        </div>

        {/* Center: Environment Selector */}
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value as any)}
          className="px-2 py-1 rounded text-xs font-bold bg-black/30 border border-white/40 text-white hover:bg-black/50 transition-colors"
          style={{ fontFamily: "'Fredoka', sans-serif" }}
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
          style={{ fontFamily: "'Fredoka', sans-serif" }}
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

        {/* Circular Hotspot Buttons with Arrow */}
        <div className="absolute inset-0 pointer-events-none">
          {hotspots
            .filter((h) => h.room === currentRoom)
            .map((hotspot, idx) => (
              <button
                key={idx}
                onClick={() => handleHotspotClick(hotspot.label)}
                className="absolute w-14 h-14 rounded-full bg-cyan-500/70 border-2 border-cyan-300 hover:bg-cyan-500/90 transition-all pointer-events-auto group shadow-lg flex items-center justify-center text-lg font-bold"
                style={{
                  left: hotspot.x,
                  top: hotspot.y,
                  transform: 'translate(-50%, -50%)',
                  fontFamily: "'Fredoka', sans-serif",
                }}
                title={hotspot.label}
              >
                →
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 rounded bg-black/90 border border-cyan-300 text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-auto"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}>
                  {hotspot.label}
                </div>
              </button>
            ))}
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

      {/* Bottom Action Bar */}
      <footer className="bg-gradient-to-r from-cyan-600 via-teal-600 to-cyan-700 h-16 px-4 flex items-center justify-between z-50 shadow-lg border-t border-cyan-400/30">
        {/* Left: Stats Display */}
        <div className="flex gap-3">
          <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-cyan-300/50">
            <span className="text-sm font-bold text-cyan-300" style={{ fontFamily: "'Fredoka', sans-serif" }}>🧠 {mindValue}</span>
          </div>
          <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-cyan-300/50">
            <span className="text-sm font-bold text-cyan-300" style={{ fontFamily: "'Fredoka', sans-serif" }}>💪 {bodyValue}</span>
          </div>
          <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-cyan-300/50">
            <span className="text-sm font-bold text-cyan-300" style={{ fontFamily: "'Fredoka', sans-serif" }}>❤️ {soulValue}</span>
          </div>
        </div>

        {/* Center: Rahu/Ketu Balance */}
        <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded border border-cyan-300/50">
          <span className="text-sm font-bold text-cyan-300">☋</span>
          <div className="w-32 h-2 bg-black/50 rounded-full border border-cyan-300/40 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-cyan-300 transition-all duration-300"
              style={{
                width: `${rahuKetuBalance}%`,
              }}
            />
          </div>
          <span className="text-sm font-bold text-cyan-300">☊</span>
        </div>

        {/* Right: Action Info */}
        <div className="text-right">
          {selectedAction ? (
            <div className="text-xs font-bold text-white" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              <div>{selectedAction}</div>
              <div className="text-cyan-300">-1 Energy</div>
            </div>
          ) : (
            <div className="text-xs text-cyan-300" style={{ fontFamily: "'Fredoka', sans-serif" }}>Tap a hotspot</div>
          )}
        </div>
      </footer>
    </div>
  );
}
