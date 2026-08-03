import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Streamdown } from 'streamdown';
import { useState } from 'react';

/**
 * All content in this page are only for example, replace with your own feature implementation
 * When building pages, remember your instructions in Frontend Best Practices, Design Guide and Common Pitfalls
 */
export default function Home() {
  const [environment, setEnvironment] = useState<'Caves' | 'Markets' | 'Kitchens' | 'Mountains' | 'Valleys' | 'Shores'>('Caves');
  const [currentRoom, setCurrentRoom] = useState<'hobby' | 'kitchen' | 'bedroom'>('hobby');
  const [isNight, setIsNight] = useState(false);
  const [moodState, setMoodState] = useState<'rahu' | 'neutral' | 'ketu'>('rahu');
  const [scrollX, setScrollX] = useState(0);

  // Asset URLs mapped by environment
  const backgroundUrls: Record<string, string> = {
    Caves: '/manus-storage/HOUSE_BACKGROUND_CONTINUOUS_CAVES_5aa203d1.png',
    Markets: '/manus-storage/HOUSE_BACKGROUND_CONTINUOUS_MARKETS_00649742.png',
    Kitchens: '/manus-storage/HOUSE_BACKGROUND_CONTINUOUS_KITCHENS_705255c1.png',
    Mountains: '/manus-storage/HOUSE_BACKGROUND_CONTINUOUS_MOUNTAINS_29701cf8.png',
    Valleys: '/manus-storage/HOUSE_BACKGROUND_CONTINUOUS_VALLEYS_869b2dd6.png',
    Shores: '/manus-storage/HOUSE_BACKGROUND_CONTINUOUS_SHORES_5812d4ef.png',
  };

  const propUrls = {
    hobby: {
      sofa: '/manus-storage/HOBBY_SOFA_CAVES_046449da.png',
      desk: '/manus-storage/HOBBY_DESK_CAVES_5ba3fd9b.png',
      shelf: '/manus-storage/HOBBY_SHELF_CAVES_2814b03f.png',
      mirror: '/manus-storage/HOBBY_MIRROR_CAVES_f3a59693.png',
    },
    kitchen: {
      fridge: '/manus-storage/KITCHEN_FRIDGE_CAVES_7ad842bb.png',
      stovetop: '/manus-storage/KITCHEN_STOVETOP_CAVES_b4240987.png',
      table: '/manus-storage/KITCHEN_TABLE_CAVES_039acf91.png',
    },
    bedroom: {
      bed: '/manus-storage/BEDROOM_BED_CAVES_88cb2241.png',
      closet: '/manus-storage/BEDROOM_CLOSET_CAVES_d9b15b9a.png',
      nightstand: '/manus-storage/BEDROOM_NIGHTSTAND_CAVES_6691d9ac.png',
    },
  };

  const uiUrls = {
    statMind: '/manus-storage/STAT_RING_MIND_e1f4b8c2.png',
    statBody: '/manus-storage/STAT_RING_BODY_2b5cee43.png',
    statSoul: '/manus-storage/STAT_RING_SOUL_7cf7aba0.png',
    rahuSymbol: '/manus-storage/MOOD_SYMBOL_RAHU_63de9431.png',
    ketuSymbol: '/manus-storage/MOOD_SYMBOL_KETU_90748d16.png',
    arrowLeft: '/manus-storage/NAV_ARROW_LEFT_9b665107.png',
    arrowRight: '/manus-storage/NAV_ARROW_RIGHT_83a1278d.png',
    overlayNight: '/manus-storage/OVERLAY_NIGHT_5002967f.png',
    overlayRahu: '/manus-storage/MOOD_OVERLAY_RAHU_8f714a4a.png',
    overlayKetu: '/manus-storage/MOOD_OVERLAY_KETU_021dcbc1.png',
  };

  const roomOrder = ['hobby', 'kitchen', 'bedroom'];
  const currentRoomIndex = roomOrder.indexOf(currentRoom);

  const handleRoomNav = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentRoomIndex > 0) {
      setCurrentRoom(roomOrder[currentRoomIndex - 1] as any);
    } else if (direction === 'right' && currentRoomIndex < roomOrder.length - 1) {
      setCurrentRoom(roomOrder[currentRoomIndex + 1] as any);
    }
  };

  const getRoomPropsForCurrentRoom = () => {
    if (currentRoom === 'hobby') {
      return [
        { img: propUrls.hobby.sofa, x: '15%', y: '55%', label: 'Sofa', scale: 0.35 },
        { img: propUrls.hobby.desk, x: '50%', y: '50%', label: 'Desk', scale: 0.40 },
        { img: propUrls.hobby.shelf, x: '78%', y: '48%', label: 'Shelf', scale: 0.38 },
        { img: propUrls.hobby.mirror, x: '88%', y: '60%', label: 'Mirror', scale: 0.30 },
      ];
    } else if (currentRoom === 'kitchen') {
      return [
        { img: propUrls.kitchen.fridge, x: '18%', y: '52%', label: 'Fridge', scale: 0.38 },
        { img: propUrls.kitchen.stovetop, x: '50%', y: '55%', label: 'Stovetop', scale: 0.36 },
        { img: propUrls.kitchen.table, x: '78%', y: '58%', label: 'Table', scale: 0.42 },
      ];
    } else {
      return [
        { img: propUrls.bedroom.bed, x: '35%', y: '55%', label: 'Bed', scale: 0.45 },
        { img: propUrls.bedroom.closet, x: '65%', y: '50%', label: 'Closet', scale: 0.40 },
        { img: propUrls.bedroom.nightstand, x: '85%', y: '62%', label: 'Nightstand', scale: 0.32 },
      ];
    }
  };

  return (
    <div className="min-h-screen bg-star-dark flex flex-col overflow-hidden">
      {/* Header with Environment Selector */}
      <header className="bg-gradient-to-b from-star-dark/80 to-star-dark/40 backdrop-blur-sm border-b border-star-gold/20 px-6 py-4 z-50">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <h1 className="font-display text-2xl prose-gold">Star Life</h1>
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
            <div className="flex items-center gap-2 border-l border-star-gold/20 pl-4">
              <button
                onClick={() => setIsNight(!isNight)}
                className="px-3 py-2 rounded text-sm font-serif bg-star-gold/10 border border-star-gold/30 hover:bg-star-gold/20 transition-colors"
              >
                {isNight ? '🌙 Night' : '☀️ Day'}
              </button>
              <button
                onClick={() => setMoodState(moodState === 'rahu' ? 'neutral' : moodState === 'neutral' ? 'ketu' : 'rahu')}
                className="px-3 py-2 rounded text-sm font-serif bg-star-gold/10 border border-star-gold/30 hover:bg-star-gold/20 transition-colors"
              >
                {moodState === 'rahu' ? '☊ Rahu' : moodState === 'neutral' ? '◐ Neutral' : '☋ Ketu'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Room Viewport */}
      <main className="flex-1 relative overflow-hidden bg-star-dark">
        {/* Background Panorama - Fixed viewport showing 1920px slice */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={backgroundUrls[environment]}
            alt={`${environment} environment`}
            className="w-full h-full object-cover"
            style={{
              width: '5760px',
              height: '100%',
              transform: `translateX(calc(-${currentRoomIndex * 1920}px))`,
              transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
              objectFit: 'cover',
            }}
          />
        </div>

        {/* Night Overlay */}
        {isNight && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url('${uiUrls.overlayNight}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.5,
            }}
          />
        )}

        {/* Mood Overlay */}
        {moodState !== 'neutral' && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url('${moodState === 'rahu' ? uiUrls.overlayRahu : uiUrls.overlayKetu}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.4,
            }}
          />
        )}

        {/* Room Props - Positioned absolutely within viewport */}
        <div className="absolute inset-0 pointer-events-none">
          {getRoomPropsForCurrentRoom().map((prop, idx) => (
            <div
              key={idx}
              className="absolute group cursor-pointer transition-transform hover:scale-105"
              style={{
                left: prop.x,
                top: prop.y,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <img
                src={prop.img}
                alt={prop.label}
                className="drop-shadow-lg"
                style={{
                  height: `${256 * prop.scale}px`,
                  width: 'auto',
                }}
              />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-star-gold/20 border border-star-gold/40 text-xs font-serif text-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-auto">
                {prop.label}
              </div>
            </div>
          ))}
        </div>

        {/* HUD Overlay - Stats & Mood Bar */}
        <div className="absolute top-6 right-6 flex gap-4 z-30 pointer-events-none">
          {/* Stat Rings */}
          <div className="flex gap-3">
            <div className="relative">
              <img src={uiUrls.statMind} alt="Mind" className="h-16 w-16 drop-shadow-lg" />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground/80">M</span>
            </div>
            <div className="relative">
              <img src={uiUrls.statBody} alt="Body" className="h-16 w-16 drop-shadow-lg" />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground/80">B</span>
            </div>
            <div className="relative">
              <img src={uiUrls.statSoul} alt="Soul" className="h-16 w-16 drop-shadow-lg" />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground/80">S</span>
            </div>
          </div>
        </div>

        {/* Mood Bar - Bottom Center */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="flex items-center gap-3 bg-star-dark/60 backdrop-blur-sm px-6 py-3 rounded-full border border-star-gold/30">
            <img src={uiUrls.rahuSymbol} alt="Rahu" className="h-8 w-8" />
            <div className="w-48 h-2 bg-star-dark/40 rounded-full border border-star-gold/20 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-star-gold via-star-gold/60 to-transparent transition-all duration-300"
                style={{
                  width: moodState === 'rahu' ? '100%' : moodState === 'neutral' ? '50%' : '0%',
                }}
              />
            </div>
            <img src={uiUrls.ketuSymbol} alt="Ketu" className="h-8 w-8" />
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={() => handleRoomNav('left')}
          disabled={currentRoomIndex === 0}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto"
        >
          <img src={uiUrls.arrowLeft} alt="Previous Room" className="h-12 w-12 drop-shadow-lg" />
        </button>
        <button
          onClick={() => handleRoomNav('right')}
          disabled={currentRoomIndex === roomOrder.length - 1}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-40 transition-all hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed pointer-events-auto"
        >
          <img src={uiUrls.arrowRight} alt="Next Room" className="h-12 w-12 drop-shadow-lg" />
        </button>

        {/* Room Label */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <h2 className="font-display text-4xl prose-gold capitalize">{currentRoom} Room</h2>
          <p className="text-foreground/60 font-serif text-sm mt-2">{environment}</p>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="bg-gradient-to-t from-star-dark/80 to-star-dark/40 border-t border-star-gold/20 px-6 py-3 text-center text-xs text-foreground/60 font-serif">
        <p>Click arrows to navigate rooms • Select environment to change vibe • Toggle day/night and mood states</p>
      </footer>
    </div>
  );
}
