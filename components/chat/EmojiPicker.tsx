// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Smile, Sticker, Film } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import StickerPicker from './StickerPicker';
import { Sticker as StickerType } from '../../types';

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onSelectGif: (url: string) => void;
  onSelectSticker: (sticker: StickerType) => void;
}

const EMOJI_CATEGORIES = {
  'Sık Kullanılanlar': ['👍', '🔥', '❤️', '😂', '🎉', '👀', '🚀', '💯'],
  'Yüzler': ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇'],
  'Nesneler': ['💡', '💣', '💎', '🔪', '🔫', '🛡️', '🔮', '🕹️', '🎮', '📱', '💻', '💾'],
  'Semboller': ['✅', '❌', '❓', '❗', '💯', '💢', '💤', '💨', '💦', '🎵', '🎶']
};

const MOCK_GIFS = [
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXNtaW1zZ3c2YnF6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6/3o7TKSjRrfIPjeiVyM/giphy.gif',
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXNtaW1zZ3c2YnF6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6/l0MYt5jPR6QX5pnqM/giphy.gif',
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXNtaW1zZ3c2YnF6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6/xT5LMHxhOfscxPfIfm/giphy.gif',
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXNtaW1zZ3c2YnF6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6/26tPplGWjN0xLybiU/giphy.gif',
];

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelectEmoji, onSelectGif, onSelectSticker }) => {
  const [activeTab, setActiveTab] = useState<'emoji' | 'gif' | 'sticker'>('emoji');
  const [search, setSearch] = useState('');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      className="absolute bottom-full right-0 mb-4 z-50 w-80 h-96"
    >
      <GlassPane className="h-full flex flex-col overflow-hidden shadow-2xl glass-morphism-2" intensity="high">
        {/* Header Tabs */}
        <div className="flex border-b border-white/5 bg-black/20 p-1">
          <TabBtn icon={<Smile size={18} />} active={activeTab === 'emoji'} onClick={() => setActiveTab('emoji')} />
          <TabBtn icon={<Film size={18} />} active={activeTab === 'gif'} onClick={() => setActiveTab('gif')} />
          <TabBtn icon={<Sticker size={18} />} active={activeTab === 'sticker'} onClick={() => setActiveTab('sticker')} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'emoji' && (
            <>
              <div className="p-2 border-b border-white/5">
                <input 
                  type="text" 
                  placeholder="Emoji Ara..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-surface rounded px-3 py-1.5 text-sm text-white outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-4">
                {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
                  <div key={category}>
                    <h4 className="text-xs font-bold text-foreground-muted uppercase mb-2 sticky top-0 bg-surface/90 py-1 backdrop-blur-sm">{category}</h4>
                    <div className="grid grid-cols-6 gap-1">
                      {emojis.map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => onSelectEmoji(emoji)}
                          className="w-full aspect-square hover:bg-white/10 rounded flex items-center justify-center text-xl transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'gif' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
               <div className="grid grid-cols-2 gap-2">
                {MOCK_GIFS.map((gif, i) => (
                  <div 
                    key={i} 
                    className="rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary"
                    onClick={() => onSelectGif(gif)}
                  >
                    <img src={gif} className="w-full h-24 object-cover" alt="GIF" />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'sticker' && (
            <StickerPicker onSelectSticker={onSelectSticker} />
          )}
        </div>
      </GlassPane>
    </motion.div>
  );
};

const TabBtn = ({ icon, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`flex-1 py-2 flex items-center justify-center rounded transition-colors ${active ? 'bg-white/10 text-white' : 'text-foreground-muted hover:text-white hover:bg-white/5'}`}
  >
    {icon}
  </button>
);

export default EmojiPicker;