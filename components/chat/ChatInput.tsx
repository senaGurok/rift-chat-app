// RISK: 🟢 LOW
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Plus, Gift, Smile, Sticker, Send, X, Paperclip, Loader2, BarChart2, Mic, Reply } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useChatStore, Attachment } from '../../stores/useChatStore';
import { useLevelStore } from '../../stores/useLevelStore';
import { useUIStore } from '../../stores/useUIStore';
import { useServerStore } from '../../stores/useServerStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useFriendStore } from '../../stores/useFriendStore';
import { User, Poll } from '../../types';
import CreatePollModal from '../modals/CreatePollModal';
import EmojiPicker from './EmojiPicker';
import DropZoneOverlay from './DropZoneOverlay';
import SuggestionPopup, { SuggestionItem } from './SuggestionPopup';
import { supabase } from '../../lib/supabase';

interface ChatInputProps {
  channelName: string;
  channelId: string;
  currentUser: User;
  threadId?: string;
  channelType: 'dm' | 'server';
}

const SLASH_COMMANDS: SuggestionItem[] = [
  { id: 'c1', type: 'command', label: 'nick', value: '/nick ', subLabel: 'Görünen adını değiştir' },
  { id: 'c2', type: 'command', label: 'shrug', value: '/shrug ', subLabel: '¯\\_(ツ)_/¯' },
  { id: 'c3', type: 'command', label: 'tableflip', value: '/tableflip ', subLabel: '(╯°□°）╯︵ ┻━┻' },
  { id: 'c4', type: 'command', label: 'me', value: '/me ', subLabel: 'Bir eylemi vurgula' },
  { id: 'c5', type: 'command', label: 'clear', value: '/clear', subLabel: 'Sohbeti temizle (yerel)' },
];

const ChatInput: React.FC<ChatInputProps> = ({ channelName, channelId, currentUser, threadId, channelType }) => {
  const { sendMessage, replyingTo, setReplyingTo, handleSlashCommand, setTyping } = useChatStore();
  const { addXp } = useLevelStore();
  const { showLevelUp } = useUIStore();
  const { activeServerId, members } = useServerStore();
  const { friends } = useFriendStore();
  const { addToast } = useNotificationStore();

  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isPollModalOpen, setPollModalOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Suggestion State
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionType, setSuggestionType] = useState<'command' | 'mention' | null>(null);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [suggestionItems, setSuggestionItems] = useState<SuggestionItem[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const emojiBtnRef = useRef<HTMLButtonElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Suggestion Logic
  useEffect(() => {
    if (inputValue.startsWith('/')) {
      const query = inputValue.slice(1).toLowerCase();
      if (!query.includes(' ')) {
        const filtered = SLASH_COMMANDS.filter(c => c.label.startsWith(query));
        if (filtered.length > 0) {
          setSuggestionType('command');
          setSuggestionItems(filtered);
          setShowSuggestions(true);
          setSelectedSuggestionIndex(0);
          return;
        }
      }
    }

    const lastWord = inputValue.split(' ').pop();
    if (lastWord && lastWord.startsWith('@')) {
      const query = lastWord.slice(1).toLowerCase();
      let potentialUsers: any[] = [];

      if (activeServerId && activeServerId !== 'explore') {
        potentialUsers = (members[activeServerId] || []).map(m => m.user);
      } else {
        potentialUsers = friends;
      }

      const filteredUsers = potentialUsers
        .filter(u => u.username.toLowerCase().includes(query) || u.displayName?.toLowerCase().includes(query))
        .map(u => ({
          id: u.id,
          type: 'user',
          label: u.displayName || u.username,
          subLabel: `${u.username}#${u.discriminator}`,
          icon: u.avatarUrl,
          value: `@${u.displayName || u.username} `
        } as SuggestionItem))
        .slice(0, 5);

      if (filteredUsers.length > 0) {
        setSuggestionType('mention');
        setSuggestionItems(filteredUsers);
        setShowSuggestions(true);
        setSelectedSuggestionIndex(0);
        return;
      }
    }

    setShowSuggestions(false);
    setSuggestionType(null);
  }, [inputValue, activeServerId, members, friends]);

  // Typing Indicator Logic - only for DMs
  const handleTypingStart = useCallback(() => {
    if (channelType !== 'dm') return; // Use prop instead of store

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Send typing = true
    setTyping(channelId, true);

    // Auto-stop typing after 3 seconds of no input
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(channelId, false);
    }, 3000);
  }, [channelType, channelId, setTyping]);

  // Cleanup typing on unmount or channel change
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (channelType === 'dm') {
        setTyping(channelId, false);
      }
    };
  }, [channelId, channelType, setTyping]);

  const insertSuggestion = (item: SuggestionItem) => {
    if (suggestionType === 'command') {
      setInputValue(item.value);
    } else if (suggestionType === 'mention') {
      const words = inputValue.split(' ');
      words.pop();
      setInputValue(words.join(' ') + (words.length > 0 ? ' ' : '') + item.value);
    }
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestionIndex(prev => Math.max(0, prev - 1));
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestionIndex(prev => Math.min(suggestionItems.length - 1, prev + 1));
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (suggestionItems[selectedSuggestionIndex]) {
          insertSuggestion(suggestionItems[selectedSuggestionIndex]);
        }
        return;
      }
      if (e.key === 'Escape') {
        setShowSuggestions(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileProcess = useCallback(async (files: FileList | null) => {
    if (!files) return;
    setIsUploading(true);
    const MAX_SIZE = 50 * 1024 * 1024; // 50MB
    const newAttachments: Attachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_SIZE) {
        addToast({ type: 'error', title: 'Dosya Çok Büyük', message: `${file.name} 50MB sınırını aşıyor.` });
        continue;
      }

      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${activeServerId || 'dm'}/${fileName}`;

        const { data, error } = await supabase.storage.from('chat-attachments').upload(filePath, file);
        let publicUrl = '';

        if (error) throw error;
        const { data: urlData } = supabase.storage.from('chat-attachments').getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;

        newAttachments.push({
          id: `att-${Date.now()}-${i}`,
          name: file.name,
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: publicUrl,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
        });

      } catch (err: any) {
        console.error('File process error:', err);
        addToast({ type: 'error', title: 'Yükleme Hatası', message: 'Dosya yüklenemedi.' });
      }
    }

    setAttachments(prev => [...prev, ...newAttachments]);
    setIsUploading(false);
  }, [activeServerId, addToast]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputValue.trim() && attachments.length === 0) || isUploading) return;

    if (inputValue.startsWith('/')) {
      const parts = inputValue.slice(1).split(' ');
      const command = '/' + parts[0].toLowerCase();
      const args = parts.slice(1);
      handleSlashCommand(command, args, channelId, currentUser);
    } else {
      sendMessage(channelId, currentUser, inputValue, attachments.length > 0 ? attachments : undefined, undefined, undefined, threadId, channelType);
      if (activeServerId && activeServerId !== 'explore') {
        const { leveledUp, newLevel } = await addXp(activeServerId, currentUser.id);
        if (leveledUp) showLevelUp(newLevel, activeServerId);
      }
    }

    setInputValue('');
    setAttachments([]);
    setShowEmojiPicker(false);
    setShowSuggestions(false);
  };

  const handlePollSubmit = (question: string, options: string[], allowMultiple: boolean) => {
    const poll: Poll = {
      id: `poll-${Date.now()}`,
      question,
      options: options.map((opt, i) => ({ id: `opt-${i}`, text: opt, votes: 0, voters: [] })),
      allowMultiple
    };
    sendMessage(channelId, currentUser, 'Anket Başlatıldı:', undefined, poll, undefined, threadId);
  };

  return (
    <div className="pb-6 px-4 md:px-6">
      <AnimatePresence>
        {isDragging && <DropZoneOverlay />}
      </AnimatePresence>

      <CreatePollModal isOpen={isPollModalOpen} onClose={() => setPollModalOpen(false)} onSubmit={handlePollSubmit} />

      <SuggestionPopup
        isOpen={showSuggestions}
        items={suggestionItems}
        selectedIndex={selectedSuggestionIndex}
        onSelect={insertSuggestion}
        position="top"
      />

      <div className="w-full max-w-7xl mx-auto relative group">
        {/* Reply Banner */}
        <AnimatePresence>
          {replyingTo && !threadId && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full left-0 right-0 mb-2 mx-2 bg-surface-elevated/95 backdrop-blur-xl border border-white/10 rounded-2xl p-3 flex items-center justify-between shadow-lg z-10"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-1 h-8 bg-primary rounded-full shadow-glow" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-foreground-secondary flex items-center gap-2">
                    <Reply size={12} /> Yanıtlanıyor: <span className="text-foreground">@{replyingTo.user.username}</span>
                  </span>
                  <span className="text-sm text-foreground-muted truncate max-w-md">{replyingTo.content}</span>
                </div>
              </div>
              <button onClick={() => setReplyingTo(null)} className="p-2 hover:bg-white/10 rounded-full transition-all duration-fast group/close">
                <X size={16} className="text-foreground-muted group-hover/close:text-foreground" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- THE CAPSULE --- */}
        <div
          className={`
            relative bg-surface-elevated transition-all duration-base rounded-[24px] flex items-end shadow-md border
            ${isFocused ? 'ring-2 ring-primary/30 border-primary/20 shadow-glow' : 'border-white/5'}
          `}
        >
          {/* Left Actions (File) */}
          <div className="p-3 pl-4 flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center transition-all duration-fast hover:scale-110 hover:bg-primary-hover active:scale-95 shadow-md"
              title="Dosya Yükle"
              disabled={isUploading}
            >
              {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={20} className="stroke-[3px]" />}
            </button>
            <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileProcess(e.target.files)} multiple />
          </div>

          {/* Input Area */}
          <div className="flex-1 py-4">
            {/* Attachments Preview - Smooth Layout */}
            <AnimatePresence>
              {attachments.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="flex gap-2 mb-3 overflow-x-auto px-2 scrollbar-thin scrollbar-thumb-white/10 pb-2"
                >
                  {attachments.map((att) => (
                    <motion.div
                      key={att.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative group bg-surface rounded-lg p-2 border border-white/5 flex items-center gap-3 pr-8 shrink-0 shadow-sm"
                    >
                      {att.type === 'image' ? (
                        <img src={att.url} className="w-10 h-10 rounded object-cover" alt="preview" />
                      ) : (
                        <Paperclip size={20} className="text-info" />
                      )}
                      <div className="flex flex-col">
                        <span className="text-xs text-foreground truncate max-w-[100px] font-semibold">{att.name}</span>
                        <span className="text-[9px] text-foreground-muted">{att.size}</span>
                      </div>
                      <button
                        onClick={() => setAttachments(attachments.filter(a => a.id !== att.id))}
                        className="absolute right-1 top-1 text-foreground-muted hover:text-danger p-1 bg-black/20 rounded-full transition-colors duration-fast"
                      >
                        <X size={12} />
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                handleTypingStart();
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={threadId ? `Konuya yaz...` : `#${channelName} kanalına mesaj gönder`}
              className="w-full bg-transparent border-none outline-none text-foreground placeholder-foreground-faint h-6 px-1 font-normal text-[15px]"
              autoComplete="off"
              disabled={isUploading}
            />
          </div>

          {/* Right Actions */}
          <div className="p-3 pr-4 flex items-center gap-2">
            <div className={`flex items-center gap-2 transition-all duration-300 ${isFocused || inputValue ? 'opacity-100' : 'opacity-80'}`}>
              <ActionIcon icon={<Gift size={20} />} tooltip="Hediye" />
              <ActionIcon icon={<BarChart2 size={20} />} onClick={() => setPollModalOpen(true)} tooltip="Anket" />
              <ActionIcon icon={<Sticker size={20} />} onClick={() => setShowEmojiPicker(!showEmojiPicker)} tooltip="Çıkartma" />

              <div className="relative">
                <button
                  ref={emojiBtnRef}
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`p-2 rounded-full hover:bg-white/10 transition-colors ${showEmojiPicker ? 'text-yellow-400 bg-white/10' : 'text-[#b9bbbe] hover:text-yellow-400'}`}
                >
                  <Smile size={20} />
                </button>

                {showEmojiPicker && (
                  <EmojiPicker
                    onSelectEmoji={(emoji) => setInputValue(prev => prev + emoji)}
                    onSelectGif={(url) => {
                      sendMessage(channelId, currentUser, '', [{ id: `gif-${Date.now()}`, url, type: 'image', name: 'GIF', size: 'GIF' }], undefined, undefined, threadId);
                      setShowEmojiPicker(false);
                    }}
                    onSelectSticker={(sticker) => {
                      sendMessage(channelId, currentUser, '', undefined, undefined, sticker, threadId);
                      setShowEmojiPicker(false);
                    }}
                  />
                )}
              </div>
            </div>

            {/* Separator */}
            {(inputValue || attachments.length > 0) && <div className="w-[1px] h-6 bg-white/10 mx-1" />}

            {/* Send Button */}
            <AnimatePresence>
              {(inputValue || attachments.length > 0) && (
                <motion.button
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 45 }}
                  onClick={() => handleSubmit()}
                  className="w-8 h-8 rounded-full bg-transparent text-primary hover:text-white flex items-center justify-center hover:bg-primary transition-all duration-fast shadow-md"
                  disabled={isUploading}
                >
                  <Send size={18} className="ml-0.5" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

const ActionIcon = ({ icon, onClick, tooltip }: any) => (
  <button
    onClick={onClick}
    aria-label={tooltip}
    className="p-2 text-foreground-muted hover:text-foreground hover:bg-white/10 rounded-full transition-all duration-fast relative group/btn"
  >
    {icon}
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-surface-elevated text-[12px] font-semibold text-foreground rounded-lg opacity-0 group-hover/btn:opacity-100 pointer-events-none transition-all duration-fast whitespace-nowrap shadow-lg scale-95 group-hover/btn:scale-100 border border-white/10">
      {tooltip}
    </div>
  </button>
);

export default ChatInput;