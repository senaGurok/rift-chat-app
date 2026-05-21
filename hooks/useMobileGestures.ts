// RISK: 🟢 LOW
import React, { useRef, useCallback } from 'react';

interface GestureConfig {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onDoubleTap?: () => void;
  onLongPress?: () => void;
  threshold?: number; // Minimum distance for swipe (px)
  longPressDelay?: number; // ms
}

export const useMobileGestures = (config: GestureConfig) => {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onDoubleTap,
    onLongPress,
    threshold = 50,
    longPressDelay = 500
  } = config;

  const touchStartRef = useRef<{ x: number, y: number, time: number } | null>(null);
  const lastTapRef = useRef<{ time: number } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const isLongPressTriggeredRef = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.targetTouches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };
    isLongPressTriggeredRef.current = false;

    // Long Press Timer
    if (onLongPress) {
      longPressTimerRef.current = window.setTimeout(() => {
        onLongPress();
        isLongPressTriggeredRef.current = true;
        // Trigger generic haptic if available
        if (navigator.vibrate) navigator.vibrate(10);
      }, longPressDelay);
    }
  }, [onLongPress, longPressDelay]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    // Clear Long Press
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    if (!touchStartRef.current || isLongPressTriggeredRef.current) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const timeDiff = Date.now() - touchStartRef.current.time;

    // --- SWIPE DETECTION ---
    if (absX > threshold || absY > threshold) {
      // Horizontal Swipe dominant
      if (absX > absY) {
        if (deltaX > 0 && onSwipeRight) onSwipeRight();
        if (deltaX < 0 && onSwipeLeft) onSwipeLeft();
      }
      // Vertical Swipe dominant
      else {
        if (deltaY > 0 && onSwipeDown) onSwipeDown();
        if (deltaY < 0 && onSwipeUp) onSwipeUp();
      }
    }
    // --- TAP DETECTION ---
    else {
      // Double Tap Logic (Tap within 300ms of previous tap)
      if (lastTapRef.current && (Date.now() - lastTapRef.current.time) < 300) {
        if (onDoubleTap) {
          onDoubleTap();
          lastTapRef.current = null; // Reset
        }
      } else {
        lastTapRef.current = { time: Date.now() };
      }
    }

    touchStartRef.current = null;
  }, [threshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onDoubleTap]);

  return {
    onTouchStart: handleTouchStart,
    onTouchEnd: handleTouchEnd
  };
};