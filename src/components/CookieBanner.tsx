import { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { grantAnalyticsConsent } from '../lib/analytics';

export function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasConsented = localStorage.getItem('cookie_consent');
    if (!hasConsented) {
      // Small delay to let the page load before showing the banner
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'true');
    grantAnalyticsConsent();
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie_consent', 'false');
    grantAnalyticsConsent();
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 z-[100] pointer-events-none flex justify-end">
      <div
        className="glass w-full sm:max-w-sm rounded-xl p-3 sm:p-4 flex flex-row sm:flex-col items-center sm:items-stretch gap-3 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] pointer-events-auto border border-accent/20 bg-[#050b14]/90 backdrop-blur-md"
        style={{ animation: 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        <p className="flex-1 text-xs text-blue-100/70 leading-snug">
          <span className="font-bold text-white">🍪 Analytics</span>{' '}
          <span className="hidden sm:inline">Este site usa cookies de analytics para entender como você interage com a página e melhorar a sua experiência.</span>
          <span className="sm:hidden">Usamos cookies de analytics para melhorar o site.</span>
        </p>
        <div className="flex items-center gap-2 shrink-0 sm:justify-end">
          <button
            onClick={handleDecline}
            aria-label="Recusar"
            className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/10 text-white hover:bg-white/5 transition-colors text-xs font-medium flex items-center justify-center cursor-pointer"
          >
            <X size={14} className="sm:mr-1 opacity-70" />
            <span className="hidden sm:inline">Recusar</span>
          </button>
          <button
            onClick={handleAccept}
            className="px-3 sm:px-4 py-1.5 rounded-lg bg-accent text-[#020b14] hover:brightness-110 transition-all font-bold text-xs flex items-center justify-center cursor-pointer"
          >
            <Check size={14} className="mr-1" />
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
