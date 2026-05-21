// RISK: 🟢 LOW
import React from 'react';
import { create } from 'zustand';

export interface ContextMenuItem {
  label: string;
  icon?: React.ReactNode;
  action: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface ContextMenuState {
  isOpen: boolean;
  position: { x: number; y: number };
  items: ContextMenuItem[];
  openContextMenu: (e: React.MouseEvent, items: ContextMenuItem[]) => void;
  closeContextMenu: () => void;
}

export const useContextMenuStore = create<ContextMenuState>((set) => ({
  isOpen: false,
  position: { x: 0, y: 0 },
  items: [],
  openContextMenu: (e, items) => {
    e.preventDefault();
    set({
      isOpen: true,
      position: { x: e.clientX, y: e.clientY },
      items,
    });
  },
  closeContextMenu: () => set({ isOpen: false }),
}));