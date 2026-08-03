 import React from 'react';
 
 interface RoomRendererProps {
   environment: 'Caves' | 'Markets' | 'Kitchens' | 'Mountains' | 'Valleys' | 'Shores';
   isNight: boolean;
   currentRoom: 'hobby' | 'kitchen' | 'bedroom';
 }
 
 const environmentColors = {
   Caves: {
     day: { walls: '#2d5016', floor: '#1a2e0a', window: '#4a7c59', accent: '#8b6f47' },
     night: { walls: '#1a1a2e', floor: '#0f0f1a', window: '#1a2e3a', accent: '#6b5a3a' },
   },
   Markets: {
     day: { walls: '#f5f5f5', floor: '#e8e8e8', window: '#87ceeb', accent: '#ff6b6b' },
     night: { walls: '#2a2a2a', floor: '#1a1a1a', window: '#1a3a4a', accent: '#ff8888' },
   },
   Kitchens: {
     day: { walls: '#d4a574', floor: '#c9a961', window: '#90ee90', accent: '#cd853f' },
     night: { walls: '#4a3a2a', floor: '#3a2a1a', window: '#1a3a1a', accent: '#8b6f47' },
   },
   Mountains: {
     day: { walls: '#f0f0f0', floor: '#e0e0e0', window: '#87ceeb', accent: '#c0c0c0' },
     night: { walls: '#1a1a2e', floor: '#0f0f1a', window: '#1a2a3a', accent: '#606080' },
   },
   Valleys: {
     day: { walls: '#e8dcc8', floor: '#d4c4b0', window: '#90ee90', accent: '#daa520' },
     night: { walls: '#3a3a2a', floor: '#2a2a1a', window: '#1a3a1a', accent: '#8b7355' },
   },
   Shores: {
     day: { walls: '#e8f4f8', floor: '#d0e8f0', window: '#4a90e2', accent: '#d4a574' },
     night: { walls: '#1a2a3a', floor: '#0f1a2a', window: '#1a3a5a', accent: '#8b7a6b' },
   },
 };
 
 // Grid dimensions: 20 columns × 11 rows
 // Each column: 5760/20 = 288px
 // Each row: 1080/11 = 98.18px
 const GRID_COLS = 20;
 const GRID_ROWS = 11;
 const COL_WIDTH = 5760 / GRID_COLS;
 const ROW_HEIGHT = 1080 / GRID_ROWS;
 
 interface FurnitureItem {
   name: string;
   col: number;
   row: number;
   colSpan: number;
   rowSpan: number;
   type: 'rect' | 'circle' | 'window';
 }
 
 const hobbyRoomFurniture: FurnitureItem[] = [
   { name: 'Window', col: 0, row: 2, colSpan: 1, rowSpan: 5, type: 'window' },
   { name: 'Chair', col: 1, row: 5, colSpan: 1, rowSpan: 2, type: 'rect' },
   { name: 'Coffee Table', col: 2, row: 7, colSpan: 1, rowSpan: 2, type: 'rect' },
   { name: 'Desk', col: 3, row: 5, colSpan: 2, rowSpan: 2, type: 'rect' },
   { name: 'Mirror', col: 5, row: 2, colSpan: 1, rowSpan: 5, type: 'rect' },
   { name: 'Pillar', col: 6, row: 0, colSpan: 1, rowSpan: 11, type: 'rect' },
 ];
 
 const kitchenRoomFurniture: FurnitureItem[] = [
   { name: 'Window', col: 10, row: 2, colSpan: 1, rowSpan: 5, type: 'window' },
   { name: 'Cupboard', col: 7, row: 1, colSpan: 1, rowSpan: 8, type: 'rect' },
   { name: 'Stove', col: 8, row: 6, colSpan: 1, rowSpan: 1, type: 'rect' },
   { name: 'Oven', col: 8, row: 7, colSpan: 1, rowSpan: 2, type: 'rect' },
   { name: 'Sink', col: 9, row: 8, colSpan: 1, rowSpan: 1, type: 'rect' },
   { name: 'Fridge', col: 10, row: 2, colSpan: 1, rowSpan: 6, type: 'rect' },
   { name: 'Chair', col: 11, row: 5, colSpan: 1, rowSpan: 2, type: 'rect' },
   { name: 'Dining Table', col: 12, row: 4, colSpan: 1, rowSpan: 3, type: 'rect' },
   { name: 'Pillar', col: 13, row: 0, colSpan: 1, rowSpan: 11, type: 'rect' },
 ];
 
 const bedroomRoomFurniture: FurnitureItem[] = [
   { name: 'Window', col: 19, row: 2, colSpan: 1, rowSpan: 5, type: 'window' },
   { name: 'Dressing Table', col: 14, row: 4, colSpan: 1, rowSpan: 3, type: 'rect' },
   { name: 'Chair', col: 15, row: 5, colSpan: 1, rowSpan: 2, type: 'rect' },
   { name: 'Side Table', col: 16, row: 7, colSpan: 1, rowSpan: 2, type: 'rect' },
   { name: 'Bed', col: 17, row: 6, colSpan: 1, rowSpan: 3, type: 'rect' },
   { name: 'Dresser', col: 19, row: 2, colSpan: 1, rowSpan: 6, type: 'rect' },
   { name: 'Pillar', col: 13, row: 0, colSpan: 1, rowSpan: 11, type: 'rect' },
 ];
 
 function renderFurniture(items: FurnitureItem[], colors: any) {
   return items.map((item, idx) => {
     const x = item.col * COL_WIDTH;
     const y = item.row * ROW_HEIGHT;
     const width = item.colSpan * COL_WIDTH;
     const height = item.rowSpan * ROW_HEIGHT;
     
     if (item.type === 'window') {
       return (
         <circle
           key={idx}
           cx={x + width / 2}
           cy={y + height / 2}
           r={Math.min(width, height) / 2 - 10}
           fill={colors.window}
           stroke={colors.accent}
           strokeWidth="8"
         />
       );
     }
     
     return (
       <rect
         key={idx}
         x={x + 5}
         y={y + 5}
         width={width - 10}
         height={height - 10}
         fill={colors.accent}
         rx="8"
       />
     );
   });
 }
 
 export function RoomRenderer({ environment, isNight, currentRoom }: RoomRendererProps) {
   const colors = environmentColors[environment][isNight ? 'night' : 'day'];
   
   let furnitureItems: FurnitureItem[] = [];
   
   switch (currentRoom) {
     case 'hobby':
       furnitureItems = hobbyRoomFurniture;
       break;
     case 'kitchen':
       furnitureItems = kitchenRoomFurniture;
       break;
     case 'bedroom':
       furnitureItems = bedroomRoomFurniture;
       break;
   }
   
   return (
     <svg
       width="1920"
       height="1080"
       viewBox="0 0 5760 1080"
       className="w-full h-full"
       style={{
         filter: isNight ? 'brightness(0.6) saturate(0.8)' : 'brightness(1) saturate(1)',
         transition: 'filter 0.5s ease-in-out',
       }}
     >
       {/* Background walls */}
       <rect x="0" y="0" width="5760" height="1080" fill={colors.walls} />
       
       {/* Flooring */}
       <rect x="0" y="800" width="5760" height="280" fill={colors.floor} />
       
       {/* Furniture */}
       {renderFurniture(furnitureItems, colors)}
     </svg>
   );
 }
