// RISK: 🟢 LOW
import React from 'react';
import { Sticker as StickerType } from '../../types';

// Mock Sticker Data
const STICKER_PACKS = [
  {
    id: 'pack-wumpus',
    name: 'Wumpus Vibe',
    stickers: [
      { id: 's1', name: 'Hi', url: 'https://cdn3.emoji.gg/emojis/9686-wumpus-wave.png', packId: 'pack-wumpus' },
      { id: 's2', name: 'Sad', url: 'https://cdn3.emoji.gg/emojis/9090-wumpus-sad.png', packId: 'pack-wumpus' },
      { id: 's3', name: 'Cool', url: 'https://cdn3.emoji.gg/emojis/5598-wumpus-cool.png', packId: 'pack-wumpus' },
      { id: 's4', name: 'Lurk', url: 'https://cdn3.emoji.gg/emojis/3474-wumpus-lurk.png', packId: 'pack-wumpus' },
    ]
  },
  {
    id: 'pack-pepe',
    name: 'Pepe Classics',
    stickers: [
      { id: 's5', name: 'Love', url: 'https://cdn3.emoji.gg/emojis/3368-pepe-love.png', packId: 'pack-pepe' },
      { id: 's6', name: 'Jam', url: 'https://cdn3.emoji.gg/emojis/8227-pepe-jam.gif', packId: 'pack-pepe' }, // Animated support
      { id: 's7', name: 'Note', url: 'https://cdn3.emoji.gg/emojis/9734-pepe-notes.png', packId: 'pack-pepe' },
    ]
  }
];

interface StickerPickerProps {
  onSelectSticker: (sticker: StickerType) => void;
}

const StickerPicker: React.FC<StickerPickerProps> = ({ onSelectSticker }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b border-white/5 bg-black/20">
        <input 
          type="text" 
          placeholder="Çıkartma Ara..." 
          className="w-full bg-surface rounded px-3 py-1.5 text-sm text-white outline-none focus:ring-1 focus:ring-primary"
        />
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-4">
        {STICKER_PACKS.map(pack => (
          <div key={pack.id}>
            <h4 className="text-xs font-bold text-foreground-muted uppercase mb-2 sticky top-0 bg-surface/90 py-1 backdrop-blur-sm z-10">
              {pack.name}
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {pack.stickers.map(sticker => (
                <button
                  key={sticker.id}
                  onClick={() => onSelectSticker(sticker)}
                  className="aspect-square rounded-lg hover:bg-white/10 flex items-center justify-center p-1 transition-colors group relative"
                >
                  <img src={sticker.url} alt={sticker.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StickerPicker;