import { useState } from 'react';

export default function Home() {
  const [environment, setEnvironment] = useState<'Caves' | 'Markets' | 'Kitchens' | 'Mountains' | 'Valleys' | 'Shores'>('Caves');
  const [isNight, setIsNight] = useState(false);

  const sceneUrls: Record<string, Record<string, string>> = {
    Caves: {
      day: '/manus-storage/SCENE_CAVES_DAY_2a4e38c9.png',
      night: '/manus-storage/SCENE_CAVES_NIGHT_efb6a5a7.png',
    },
    Markets: {
      day: '/manus-storage/SCENE_MARKETS_DAY_be00d01d.png',
      night: '/manus-storage/SCENE_MARKETS_NIGHT_8a96f68e.png',
    },
    Kitchens: {
      day: '/manus-storage/SCENE_KITCHENS_DAY_471a532f.png',
      night: '/manus-storage/SCENE_KITCHENS_NIGHT_c779b708.png',
    },
    Mountains: {
      day: '/manus-storage/SCENE_MOUNTAINS_DAY_41767b5e.png',
      night: '/manus-storage/SCENE_MOUNTAINS_NIGHT_fc3ae108.png',
    },
    Valleys: {
      day: '/manus-storage/SCENE_VALLEYS_DAY_6c6217b1.png',
      night: '/manus-storage/SCENE_VALLEYS_NIGHT_fcaa9ff5.png',
    },
    Shores: {
      day: '/manus-storage/SCENE_SHORES_DAY_1b0edcd9.png',
      night: '/manus-storage/SCENE_SHORES_NIGHT_b04b1a92.png',
    },
  };

  const uiUrls = {
    statMind: '/manus-storage/STAT_RING_MIND_e1f4b8c2.png',
    statBody: '/manus-storage/STAT_RING_BODY_2b5cee43.png',
    statSoul: '/manus-storage/STAT_RING_SOUL_7cf7aba0.png',
    rahuSymbol: '/manus-storage/MOOD_SYMBOL_RAHU_63de9431.png',
    ketuSymbol: '/manus-storage/MOOD_SYMBOL_KETU_90748d16.png',
  };

  const actionButtons = [
    { label: 'Meditate', x: '15%', y: '70%' },
    { label: 'Journal', x: '35%', y: '75%' },
    { label: 'Read', x: '55%', y: '70%' },
    { label: 'Reflect', x: '75%', y: '75%' },
    { label: 'Listen Music', x: '25%', y: '80%' },
    { label: 'Arrange Space', x: '65%', y: '80%' },
    { label: 'Grab Snack', x: '45%', y: '70%' },
    { label: 'Cook', x: '55%', y: '75%' },
    { label: 'Make Tea', x: '65%', y: '70%' },
    { label: 'Eat', x: '75%', y: '75%' },
    { label: 'Prep Meal', x: '50%', y: '80%' },
    { label: 'Clean Up', x: '70%', y: '80%' },
    { label: 'Sleep', x: '70%', y: '70%' },
    { label: 'Rest', x: '80%', y: '75%' },
    { label: 'Dress', x: '85%', y: '70%' },
    { label: 'Relax', x: '90%', y: '75%' },
    { label: 'Dream', x: '75%', y: '80%' },
    { label: 'Refresh', x: '88%', y: '80%' },
  ];

  const sceneUrl = sceneUrls[environment][isNight ? 'night' : 'day'];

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
      <main className="flex-1 relative overflow-hidden bg-star-dark flex items-center justify-center">
        {/* Static Scene Image */}
        <img
          src={sceneUrl}
          alt={`${environment} ${isNight ? 'night' : 'day'}`}
          className="h-full w-auto object-contain"
        />

        {/* Action Button Overlays */}
        <div className="absolute inset-0 pointer-events-none">
          {actionButtons.map((btn, idx) => (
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

        {/* HUD */}
        <div className="absolute top-6 right-6 flex gap-3 z-30 pointer-events-none">
          <div className="relative">
            <img src={uiUrls.statMind} alt="Mind" className="h-14 w-14 drop-shadow-lg" />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground/80">M</span>
          </div>
          <div className="relative">
            <img src={uiUrls.statBody} alt="Body" className="h-14 w-14 drop-shadow-lg" />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground/80">B</span>
          </div>
          <div className="relative">
            <img src={uiUrls.statSoul} alt="Soul" className="h-14 w-14 drop-shadow-lg" />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground/80">S</span>
          </div>
        </div>

        {/* Mood Bar */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="flex items-center gap-2 bg-star-dark/60 backdrop-blur-sm px-4 py-2 rounded-full border border-star-gold/30">
            <img src={uiUrls.rahuSymbol} alt="Rahu" className="h-6 w-6" />
            <div className="w-40 h-2 bg-star-dark/40 rounded-full border border-star-gold/20 overflow-hidden">
              <div className="h-full w-2/3 bg-gradient-to-r from-star-gold to-transparent" />
            </div>
            <img src={uiUrls.ketuSymbol} alt="Ketu" className="h-6 w-6" />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-t from-star-dark/80 to-star-dark/40 border-t border-star-gold/20 px-6 py-2 text-center text-xs text-foreground/60 font-serif">
        <p>Select environment to change vibe • Toggle day/night • Hover over action buttons to see why</p>
      </footer>
    </div>
  );
}
