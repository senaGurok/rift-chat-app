// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hash, Volume2, X } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import { TEXT_CHANNEL_ICONS, VOICE_CHANNEL_ICONS, ChannelIconOption } from '../../lib/channelIcons';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const CreateChannelModal: React.FC = () => {
  const {
    isCreateChannelOpen,
    closeCreateChannel,
    createChannel,
    activeServerId,
    createChannelCategoryId,
    categories
  } = useServerStore();

  const [channelName, setChannelName] = useState('');
  const [channelType, setChannelType] = useState<'text' | 'voice'>('text');
  const [selectedIcon, setSelectedIcon] = useState('Hash');
  const [showIconPicker, setShowIconPicker] = useState(false);

  if (!isCreateChannelOpen || !activeServerId) return null;

  const icons = channelType === 'voice' ? VOICE_CHANNEL_ICONS : TEXT_CHANNEL_ICONS;
  const serverCategories = categories[activeServerId] || [];

  const handleTypeChange = (type: 'text' | 'voice') => {
    setChannelType(type);
    setSelectedIcon(type === 'voice' ? 'Volume2' : 'Hash');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;
    createChannel(activeServerId, channelName.trim(), channelType, createChannelCategoryId || undefined, selectedIcon);
    setChannelName('');
    setChannelType('text');
    setSelectedIcon('Hash');
  };

  const SelectedIconComponent = icons.find(i => i.id === selectedIcon)?.icon || (channelType === 'voice' ? Volume2 : Hash);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={closeCreateChannel}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
        >
          <GlassPane className="w-full max-w-md overflow-hidden" intensity="high">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">Kanal Oluştur</h2>
                <button onClick={closeCreateChannel} className="text-foreground-muted hover:text-foreground transition-colors"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Channel Type */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground-secondary uppercase">Kanal Tipi</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      onClick={() => handleTypeChange('text')}
                      className={`
                        flex flex-col items-center gap-2 p-4 rounded-xl border cursor-pointer transition-all
                        ${channelType === 'text' ? 'bg-primary/20 border-primary' : 'bg-surface border-transparent hover:bg-surface-hover'}
                      `}
                    >
                      <Hash size={24} className={channelType === 'text' ? 'text-primary' : 'text-foreground-muted'} />
                      <span className={`text-sm font-medium ${channelType === 'text' ? 'text-primary' : 'text-foreground-muted'}`}>Metin</span>
                    </div>
                    <div
                      onClick={() => handleTypeChange('voice')}
                      className={`
                        flex flex-col items-center gap-2 p-4 rounded-xl border cursor-pointer transition-all
                        ${channelType === 'voice' ? 'bg-green-500/20 border-green-500' : 'bg-surface border-transparent hover:bg-surface-hover'}
                      `}
                    >
                      <Volume2 size={24} className={channelType === 'voice' ? 'text-green-400' : 'text-foreground-muted'} />
                      <span className={`text-sm font-medium ${channelType === 'voice' ? 'text-green-400' : 'text-foreground-muted'}`}>Ses</span>
                    </div>
                  </div>
                </div>

                {/* Channel Name with Icon Picker */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground-secondary uppercase">Kanal Adı</label>
                  <div className="flex gap-2">
                    {/* Icon Button */}
                    <button
                      type="button"
                      onClick={() => setShowIconPicker(!showIconPicker)}
                      className={`
                        p-3 rounded-lg border transition-all flex-shrink-0
                        ${showIconPicker ? 'bg-primary/20 border-primary' : 'bg-surface border-white/10 hover:bg-surface-hover'}
                      `}
                    >
                      <SelectedIconComponent size={18} className={showIconPicker ? 'text-primary' : 'text-foreground-muted'} />
                    </button>
                    {/* Name Input - NO RESTRICTIONS */}
                    <input
                      type="text"
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      placeholder="Genel Sohbet"
                      className="flex-1 px-4 py-2.5 rounded-lg bg-surface border border-white/10 text-foreground outline-none focus:border-primary transition-colors"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-foreground-muted">İstediğiniz formatta yazabilirsiniz</p>
                </div>

                {/* Icon Picker Grid */}
                {showIconPicker && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-8 gap-1.5 p-3 rounded-xl bg-surface border border-white/10">
                      {icons.map((iconOption: ChannelIconOption) => {
                        const IconComponent = iconOption.icon;
                        return (
                          <button
                            key={iconOption.id}
                            type="button"
                            onClick={() => {
                              setSelectedIcon(iconOption.id);
                              setShowIconPicker(false);
                            }}
                            title={iconOption.name}
                            className={`
                              p-2 rounded-lg transition-all
                              ${selectedIcon === iconOption.id ? 'bg-primary text-white' : 'hover:bg-white/10 text-foreground-muted'}
                            `}
                          >
                            <IconComponent size={16} />
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="ghost" type="button" onClick={closeCreateChannel}>İptal</Button>
                  <Button type="submit" disabled={!channelName.trim()}>Kanal Oluştur</Button>
                </div>
              </form>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreateChannelModal;