import { useState } from 'react';

export default function Home() {
  const [environment, setEnvironment] = useState<'Caves' | 'Markets' | 'Kitchens' | 'Mountains' | 'Valleys' | 'Shores'>('Caves');
  const [isNight, setIsNight] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<'hobby' | 'kitchen' | 'bedroom'>('hobby');
  const [mindValue] = useState(75);
  const [bodyValue] = useState(60);
  const [soulValue] = useState(85);
  const [rahuKetuBalance] = useState(65);
  const [energyValue] = useState(80);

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

  // Energy bar component
  const EnergyBar = ({ value }: { value: number }) => {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs font-serif text-star-gold">Energy</span>
        <div className="w-24 h-2 bg-star-dark/50 rounded-full border border-star-gold/40 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-star-gold to-star-gold/60 transition-all duration-300"
            style={{ width: `${value}%` }}
          />
        </div>
        <span className="text-xs font-serif text-star-gold">{value}</span>
      </div>
    );
  };

  // Simple donut stat component with outline icons
  const StatDonut = ({ value, icon }: { value: number; icon: string }) => {
    const circumference = 2 * Math.PI * 40;
    const offset = circumference - (value / 100) * circumference;

    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <svg className="absolute w-full h-full" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(212, 175, 55, 0.15)" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#d4af37"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center gap-0.5">
          <span className="text-lg">{icon}</span>
          <span className="text-xs font-bold text-star-gold">{value}</span>
        </div>
      </div>
    );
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
    <div className="min-h-screen bg-star-dark flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-gradient-to-b from-star-dark/80 to-star-dark/40 backdrop-blur-sm border-b border-star-gold/20 px-6 py-4 z-50">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl prose-gold">Star Life — Visual Prototype</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-serif text-foreground/80">Environment:</label>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as any)}
                className="px-3 py-2 rounded bg-star-gold/10 border border-star-gold/30 text-foreground font-serif text-sm hover:bg-star-gold/20 transition-colors"
              >
                <option value="Caves">Caves — Intimate Cocoon</option>
                <option value="Markets">Markets — Dynamic Exchange</option>
                <option value="Kitchens">Kitchens — Creative Alchemy</option>
                <option value="Mountains">Mountains — Elevated Clarity</option>
                <option value="Valleys">Valleys — Grounded Connection</option>
                <option value="Shores">Shores — Sophisticated Transition</option>
              </select>
            </div>
            <button
              onClick={() => setIsNight(!isNight)}
              className="px-3 py-2 rounded text-sm font-serif bg-star-gold/10 border border-star-gold/30 hover:bg-star-gold/20 transition-colors"
            >
              {isNight ? '🌙 Night' : '☀️ Day'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Scene */}
      <main className="flex-1 relative overflow-hidden bg-star-dark">
        {/* Panorama viewport */}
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

        {/* Action buttons */}
        <div className="absolute inset-0 pointer-events-none">
          {actionButtons
            .filter((btn) => btn.room === currentRoom)
            .map((btn, idx) => (
              <button
                key={idx}
                className="absolute px-2 py-1 rounded text-xs font-serif bg-star-gold/20 border border-star-gold/40 text-foreground hover:bg-star-gold/40 transition-all pointer-events-auto group"
                style={{
                  left: btn.x,
                  top: btn.y,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {btn.label}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded bg-star-gold/30 border border-star-gold/50 text-xs font-serif text-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-auto">
                  Why: Your chart
                </div>
              </button>
            ))}
        </div>

        {/* Energy Bar - Top Left */}
        <div className="absolute top-6 left-6 z-30 pointer-events-none">
          <EnergyBar value={energyValue} />
        </div>

        {/* Stat Donuts - Top Right */}
        <div className="absolute top-6 right-6 flex gap-3 z-30 pointer-events-none">
          <StatDonut value={mindValue} icon="🧠" />
          <StatDonut value={bodyValue} icon="💪" />
          <StatDonut value={soulValue} icon="❤️" />
        </div>

        {/* Rahu/Ketu Balance Bar - Bottom Center */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="flex items-center gap-3 bg-star-dark/70 backdrop-blur-sm px-6 py-3 rounded-lg border border-star-gold/30">
            <span className="text-2xl font-bold text-star-gold drop-shadow-lg">☋</span>
            <div className="w-48 h-3 bg-star-dark/50 rounded-full border border-star-gold/40 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-star-gold via-star-gold/60 to-transparent transition-all duration-300"
                style={{
                  width: `${rahuKetuBalance}%`,
                }}
              />
            </div>
            <span className="text-2xl font-bold text-star-gold drop-shadow-lg">☊</span>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={() => handleRoomNav('left')}
          disabled={currentRoomIndex === 0}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto"
        >
          <span className="text-5xl font-bold text-star-gold drop-shadow-lg">‹</span>
        </button>
        <button
          onClick={() => handleRoomNav('right')}
          disabled={currentRoomIndex === roomOrder.length - 1}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto"
        >
          <span className="text-5xl font-bold text-star-gold drop-shadow-lg">›</span>
        </button>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-t from-star-dark/80 to-star-dark/40 border-t border-star-gold/20 px-6 py-2 text-center text-xs text-foreground/60 font-serif">
        <p>Click arrows to navigate rooms • Select environment to change vibe • Toggle day/night</p>
      </footer>
    </div>
  );
}
