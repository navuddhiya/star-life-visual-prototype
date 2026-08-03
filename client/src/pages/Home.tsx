 import React, { useState, useEffect } from 'react';
 import { RoomRenderer } from '../components/RoomRenderer';
 
 export default function Home() {
   const [environment, setEnvironment] = useState<'Caves' | 'Markets' | 'Kitchens' | 'Mountains' | 'Valleys' | 'Shores'>('Caves');
   const [isNight, setIsNight] = useState(false);
   const [currentRoom, setCurrentRoom] = useState<'hobby' | 'kitchen' | 'bedroom'>('hobby');
   const [energy, setEnergy] = useState(8);
   
   const MAX_ENERGY = 11;
   const RECHARGE_TIME = 300;
   const [secondsUntilRecharge, setSecondsUntilRecharge] = useState(120);
 
   useEffect(() => {
     const interval = setInterval(() => {
       setSecondsUntilRecharge((prev) => {
         if (prev <= 1) {
           if (energy < MAX_ENERGY) {
             setEnergy((e) => Math.min(e + 1, MAX_ENERGY));
             return RECHARGE_TIME;
           }
           return 0;
         }
         return prev - 1;
       });
     }, 1000);
     return () => clearInterval(interval);
   }, [energy]);
   
   const navigateRoom = (direction: 'prev' | 'next') => {
     const rooms: ('hobby' | 'kitchen' | 'bedroom')[] = ['hobby', 'kitchen', 'bedroom'];
     const currentIndex = rooms.indexOf(currentRoom);
     const newIndex = direction === 'next' 
       ? (currentIndex + 1) % rooms.length
       : (currentIndex - 1 + rooms.length) % rooms.length;
     setCurrentRoom(rooms[newIndex]);
   };
   
   return (
     <div className="w-full h-screen bg-black flex flex-col">
       {/* Top Bar */}
       <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white p-4 flex items-center justify-between">
         <div className="flex items-center gap-4">
           <span className="text-2xl">⚡</span>
           <div className="bg-amber-500 rounded-full px-3 py-1">
             <span className="font-bold">{energy}/11</span>
           </div>
         </div>
         
         <select 
           value={environment}
           onChange={(e) => setEnvironment(e.target.value as any)}
           className="bg-amber-700 text-white px-4 py-2 rounded border-2 border-amber-500"
         >
           <option value="Caves">Caves</option>
           <option value="Markets">Markets</option>
           <option value="Kitchens">Kitchens</option>
           <option value="Mountains">Mountains</option>
           <option value="Valleys">Valleys</option>
           <option value="Shores">Shores</option>
         </select>
         
         <button 
           onClick={() => setIsNight(!isNight)}
           className="bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 rounded border-2 border-amber-500"
         >
           {isNight ? '🌙 Night' : '☀️ Day'}
         </button>
       </div>
       
       {/* Room Viewport */}
       <div className="flex-1 flex items-center justify-center bg-black overflow-hidden relative">
         <RoomRenderer 
           environment={environment}
           isNight={isNight}
           currentRoom={currentRoom}
         />
         
         {/* Navigation Arrows */}
         <button
           onClick={() => navigateRoom('prev')}
           className="absolute left-8 text-white text-5xl hover:text-amber-400 transition z-10"
         >
           ‹
         </button>
         
         <button
           onClick={() => navigateRoom('next')}
           className="absolute right-8 text-white text-5xl hover:text-amber-400 transition z-10"
         >
           ›
         </button>
       </div>
       
       {/* Bottom HUD */}
       <div className="bg-amber-900 text-white p-4 flex items-center justify-between">
         <div className="flex gap-4">
           <div className="flex items-center gap-2">
             <span>🧠</span>
             <span className="font-bold">Mind: 75</span>
           </div>
           <div className="flex items-center gap-2">
             <span>💪</span>
             <span className="font-bold">Body: 60</span>
           </div>
           <div className="flex items-center gap-2">
             <span>❤️</span>
             <span className="font-bold">Soul: 85</span>
           </div>
         </div>
         
         <div className="flex items-center gap-4">
           <span>☋ Ketu</span>
           <div className="w-32 h-4 bg-amber-700 rounded-full overflow-hidden">
             <div className="w-1/3 h-full bg-amber-400"></div>
           </div>
           <span>☊ Rahu</span>
         </div>
       </div>
     </div>
   );
 }
