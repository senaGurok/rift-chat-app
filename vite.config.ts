// RISK: 🟢 LOW
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
      manifest: {
        name: 'Rift Communication',
        short_name: 'Rift',
        description: 'Next Gen Communication Platform',
        theme_color: '#0a0a0c',
        background_color: '#0a0a0c',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'https://api.dicebear.com/7.x/shapes/svg?seed=RiftIcon',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          },
          {
            src: 'https://api.dicebear.com/7.x/shapes/svg?seed=RiftIcon',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  build: {
    target: 'esnext',
    minify: 'esbuild',
    chunkSizeWarningLimit: 600, // Increased for livekit
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // React core
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          // Animation
          if (id.includes('framer-motion')) {
            return 'vendor-animation';
          }
          // UI utilities
          if (id.includes('lucide-react') || id.includes('clsx') || id.includes('tailwind-merge')) {
            return 'vendor-ui';
          }
          // Core state & auth
          if (id.includes('zustand') || id.includes('@supabase/') || id.includes('jose')) {
            return 'vendor-core';
          }
          // LiveKit - separate chunk (large library)
          if (id.includes('livekit-client') || id.includes('@livekit/')) {
            return 'vendor-livekit';
          }
          // Virtualization
          if (id.includes('react-virtuoso')) {
            return 'vendor-virtuoso';
          }
          // Router
          if (id.includes('react-router')) {
            return 'vendor-router';
          }
        }
      }
    }
  },
  server: {
    host: true,
    port: 5173
  }
});