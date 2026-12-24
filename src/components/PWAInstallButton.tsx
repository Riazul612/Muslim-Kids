import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F6B4B]">
        <Smartphone className="h-4 w-4" />
        Installed on device
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F6B4B] font-semibold text-white transition hover:bg-[#0B5239] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="h-4 w-4" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8CCB0] bg-[#FDF4DE] font-semibold text-[#6F4C0B] transition hover:bg-[#F8EAC6] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="h-4 w-4" />
        {isIOS ? 'Add to Home' : 'Install on Phone'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="surface-card w-full max-w-sm rounded-3xl p-6 animate-gentle-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#163026]">
                  Install Little Muslim
                </h3>
                <p className="mt-1 text-sm text-[#4C665B]">
                  Use Little Muslim like a native app with offline lessons.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowGuide(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#4C665B] hover:bg-[#F4EFE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 rounded-2xl bg-[#FBF8F1] p-4 text-sm text-[#163026]">
              {isIOS ? (
                <>
                  <p>1. Tap the <strong>Share</strong> icon in Safari.</p>
                  <p>2. Scroll down and select <strong>Add to Home Screen</strong>.</p>
                  <p>3. Tap <strong>Add</strong> to launch offline anytime.</p>
                </>
              ) : (
                <>
                  <p>1. Open this page in <strong>Chrome</strong> on your Android phone.</p>
                  <p>2. Tap the menu (three dots) in the top right.</p>
                  <p>3. Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#0F6B4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B5239] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-sm items-center justify-center gap-2 rounded-xl bg-[#6F4C0B] px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:bottom-6 lg:left-auto lg:right-6">
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Offline mode — downloaded lessons are ready</span>
    </div>
  );
};
