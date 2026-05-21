// RISK: 🟢 LOW
import { create } from 'zustand';

interface LightboxState {
  isOpen: boolean;
  src: string | null;
  alt: string;
  type: 'image' | 'video'; // Future proofing
  
  openImage: (src: string, alt?: string) => void;
  closeLightbox: () => void;
}

export const useLightboxStore = create<LightboxState>((set) => ({
  isOpen: false,
  src: null,
  alt: '',
  type: 'image',

  openImage: (src, alt = 'Görsel') => set({ isOpen: true, src, alt, type: 'image' }),
  closeLightbox: () => set({ isOpen: false, src: null }),
}));