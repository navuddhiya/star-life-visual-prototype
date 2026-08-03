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

  // Environment-specific color themes from STAR_LIFE_DESIGN_GUIDE.md
  const colorThemes: Record<string, { day: { bg: string; text: string; accent: string; accentLight: string; primary: string }; night: { bg: string; text: string; accent: string; accentLight: string; primary: string } }> = {
    Caves: {
      day: { bg: 'bg-amber-100', text: 'text-amber-950', accent: 'bg-amber-700', accentLight: 'text-amber-700', primary: '#D97706' },
      night: { bg: 'bg-slate-900', text: 'text-amber-100', accent: 'bg-amber-600', accentLight: 'text-amber-400', primary: '#FBBF24' },
    },
    Markets: {
      day: { bg: 'bg-rose-50', text: 'text-rose-950', accent: 'bg-rose-600', accentLight: 'text-rose-600', primary: '#E11D48' },
      night: { bg: 'bg-slate-900', text: 'text-rose-100', accent: 'bg-rose-700', accentLight: 'text-rose-400', primary: '#FB7185' },
    },
    Kitchens: {
      day: { bg: 'bg-orange-100', text: 'text-orange-950', accent: 'bg-orange-700', accentLight: 'text-orange-700', primary: '#EA580C' },
      night: { bg: 'bg-slate-900', text: 'text-orange-100', accent: 'bg-orange-700', accentLight: 'text-orange-400', primary: '#FDBA74' },
    },
    Mountains: {
      day: { bg: 'bg-slate-100', text: 'text-slate-900', accent: 'bg-slate-700', accentLight: 'text-slate-700', primary: '#475569' },
      night: { bg: 'bg-slate-900', text: 'text-slate-100', accent: 'bg-slate-600', accentLight: 'text-slate-300', primary: '#CBD5E1' },
    },
    Valleys: {
      day: { bg: 'bg-amber-50', text: 'text-amber-950', accent: 'bg-amber-700', accentLight: 'text-amber-700', primary: '#B45309' },
      night: { bg: 'bg-slate-900', text: 'text-amber-100', accent: 'bg-amber-700', accentLight: 'text-amber-400', primary: '#FCD34D' },
    },
    Shores: {
      day: { bg: 'bg-cyan-50', text: 'text-cyan-950', accent: 'bg-cyan-700', accentLight: 'text-cyan-700', primary: '#0891B2' },
      night: { bg: 'bg-slate-900', text: 'text-cyan-100', accent: 'bg-cyan-700', accentLight: 'text-cyan-400', primary: '#06B6D4' },
    },
  };

  const theme = colorThemes[environment][isNight ? 'night' : 'day'];

  const sceneUrls: Record<string, Record<string, string>> = {
    Caves: {
      day: '/manus-storage/SCENE_CAVES_DAY_NEW.png',
      night: '/manus-storage/SCENE_CAVES_NIGHT_NEW.png',
    },
    Markets: {
      day: '/manus-storage/SCENE_MARKETS_DAY_NEW.png',
      night: '/manus-storage/SCENE_MARKETS_NIGHT_NEW.png',
    },
    Kitchens: {
      day: '/manus-storage/SCENE_KITCHENS_DAY_NEW.png',
      night: '/manus-storage/SCENE_KITCHENS_NIGHT_NEW.png',
    },
    Mountains: {
      day: '/manus-storage/SCENE_MOUNTAINS_DAY_NEW.png',
      night: '/manus-storage/SCENE_MOUNTAINS_NIGHT_NEW.png',
    },
    Valleys: {
      day: '/manus-storage/SCENE_VALLEYS_DAY_NEW.png',
      night: '/manus-storage/SCENE_VALLEYS_NIGHT_NEW.png',
    },
    Shores: {
      day: '/manus-storage/SCENE_SHORES_DAY_NEW.png',
      night: '/manus-storage/SCENE_SHORES_NIGHT_NEW.png',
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
    <div className={`min-h-screen flex flex-col overflow-hidden ${theme.bg} transition-colors duration-500`} style={{ fontFamily: "'Fredoka', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&display=swap');
      `}</style>

      {/* Top Bar */}
      <header className={`h-12 px-4 flex items-center justify-between z-50 border-b transition-colors duration-500`} style={{ borderColor: isNight ? '#1f2937' : '#e5e7eb', backgroundColor: isNight ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 0.7)' }}>
        {/* Left: Energy Bar */}
        <div className="flex items-center gap-2">
          <span className="text-lg">⚡</span>
          <div className={`w-32 h-4 rounded-full border overflow-hidden transition-colors duration-500`} style={{ backgroundColor: isNight ? '#1f2937' : '#f3f4f6', borderColor: theme.primary }}>
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${(currentEnergy / MAX_ENERGY) * 100}%`, backgroundColor: theme.primary }}
            />
          </div>
          <span className={`font-bold text-sm ${theme.text} transition-colors duration-500`}>{currentEnergy}/{MAX_ENERGY}</span>
        </div>

        {/* Center: Environment Selector */}
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value as any)}
          className={`px-2 py-1 rounded text-xs font-bold border transition-colors duration-500`}
          style={{ backgroundColor: isNight ? '#1f2937' : '#ffffff', borderColor: theme.primary, color: theme.text }}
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
          className={`px-2 py-1 rounded text-xs font-bold border transition-colors duration-500`}
          style={{ backgroundColor: isNight ? '#1f2937' : '#ffffff', borderColor: theme.primary, color: theme.text }}
        >
          {isNight ? '🌙' : '☀️'}
        </button>
      </header>

      {/* Main Scene */}
      <main className="flex-1 relative overflow-hidden transition-colors duration-500" style={{ backgroundColor: isNight ? '#0f172a' : '#f9fafb' }}>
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

        {/* Circular Hotspot Buttons */}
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
                  background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), transparent), radial-gradient(circle, ${theme.primary} 0%, ${theme.primary} 100%)`,
                  border: '2px solid rgba(255,255,255,0.3)',
                  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.2), 0 8px 16px rgba(0,0,0,0.3)',
                }}
                title={hotspot.label}
              >
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 rounded border text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-auto" style={{ backgroundColor: isNight ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.9)', borderColor: theme.primary, color: theme.text }}>
                  {hotspot.label}
                </div>
              </button>
            ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={() => handleRoomNav('left')}
          disabled={currentRoomIndex === 0}
          className={`absolute left-4 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto text-4xl font-bold drop-shadow-lg ${theme.accentLight}`}
        >
          ‹
        </button>
        <button
          onClick={() => handleRoomNav('right')}
          disabled={currentRoomIndex === roomOrder.length - 1}
          className={`absolute right-4 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto text-4xl font-bold drop-shadow-lg ${theme.accentLight}`}
        >
          ›
        </button>
      </main>

      {/* Bottom Action Bar */}
      <footer className={`h-16 px-4 flex items-center justify-between z-50 border-t transition-colors duration-500`} style={{ borderColor: isNight ? '#1f2937' : '#e5e7eb', backgroundColor: isNight ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 0.7)' }}>
        {/* Left: Stats Display */}
        <div className="flex gap-3">
          <div className={`flex items-center gap-1 px-2 py-1 rounded border transition-colors duration-500`} style={{ backgroundColor: isNight ? '#1f2937' : '#ffffff', borderColor: theme.primary }}>
            <span className={`text-sm font-bold ${theme.accentLight}`}>🧠 {mindValue}</span>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded border transition-colors duration-500`} style={{ backgroundColor: isNight ? '#1f2937' : '#ffffff', borderColor: theme.primary }}>
            <span className={`text-sm font-bold ${theme.accentLight}`}>💪 {bodyValue}</span>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded border transition-colors duration-500`} style={{ backgroundColor: isNight ? '#1f2937' : '#ffffff', borderColor: theme.primary }}>
            <span className={`text-sm font-bold ${theme.accentLight}`}>❤️ {soulValue}</span>
          </div>
        </div>

        {/* Center: Rahu/Ketu Balance */}
        <div className={`flex items-center gap-2 px-3 py-1 rounded border transition-colors duration-500`} style={{ backgroundColor: isNight ? '#1f2937' : '#ffffff', borderColor: theme.primary }}>
          <span className={`text-sm font-bold ${theme.accentLight}`}>☋</span>
          <div className={`w-32 h-2 rounded-full border overflow-hidden transition-colors duration-500`} style={{ backgroundColor: isNight ? '#111827' : '#e5e7eb', borderColor: theme.primary }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${rahuKetuBalance}%`,
                backgroundColor: theme.primary,
              }}
            />
          </div>
          <span className={`text-sm font-bold ${theme.accentLight}`}>☊</span>
        </div>

        {/* Right: Action Info */}
        <div className="text-right">
          {selectedAction ? (
            <div className={`text-xs font-bold ${theme.text} transition-colors duration-500`}>
              <div>{selectedAction}</div>
              <div className={theme.accentLight}>-1 Energy</div>
            </div>
          ) : (
            <div className={`text-xs transition-colors duration-500`} style={{ color: isNight ? '#9ca3af' : '#6b7280' }}>Tap a hotspot</div>
          )}
        </div>
      </footer>
    </div>
  );
}
