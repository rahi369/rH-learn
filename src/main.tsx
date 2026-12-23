import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

interface EarlyBeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

declare global {
  interface Window {
    __deferredPWAInstallPrompt?: EarlyBeforeInstallPromptEvent | null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    window.__deferredPWAInstallPrompt = e as EarlyBeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    window.__deferredPWAInstallPrompt = null;
  });

  if (import.meta.env.PROD) {
    registerSW({
      immediate: true,
      onRegisteredSW() {
        // Service worker active for Home Screen installation & offline study caching
      },
      onRegisterError() {
        // Ignore registration error in unsupported contexts
      },
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
