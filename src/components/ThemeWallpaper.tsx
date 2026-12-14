import React, { useState } from 'react';
import lightWallpaper from '../assets/images/wallpaper_academic_light_1797250263170.jpg';
import darkWallpaper from '../assets/images/wallpaper_academic_dark_1797250264397.jpg';

export function ThemeWallpaper() {
  const [lightBroken, setLightBroken] = useState(false);
  const [darkBroken, setDarkBroken] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#F5F2EB] dark:bg-[#0C1411]"
    >
      {/* Fallback & Base Architectural Atmospheric Wash */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 55% at 12% 0%, rgba(27, 59, 49, 0.08), transparent 68%), radial-gradient(ellipse 65% 50% at 92% 10%, rgba(212, 175, 99, 0.12), transparent 68%), radial-gradient(rgba(27, 59, 49, 0.055) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 26px 26px',
        }}
      />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 55% at 14% 0%, rgba(49, 91, 77, 0.22), transparent 70%), radial-gradient(ellipse 65% 50% at 90% 12%, rgba(216, 184, 120, 0.09), transparent 70%), radial-gradient(rgba(216, 184, 120, 0.065) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 26px 26px',
        }}
      />

      {/* Bespoke Light Mode Editorial Wallpaper */}
      {!lightBroken && (
        <img
          src={lightWallpaper}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setLightBroken(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70 dark:hidden"
        />
      )}

      {/* Bespoke Dark Mode Editorial Wallpaper */}
      {!darkBroken && (
        <img
          src={darkWallpaper}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setDarkBroken(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-60 hidden dark:block"
        />
      )}

      {/* Measured Readability Scrim protecting WCAG AA text legibility across the center canvas */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#F5F2EB]/45 via-[#F5F2EB]/60 to-[#F5F2EB]/55 dark:from-[#0C1411]/45 dark:via-[#0C1411]/62 dark:to-[#0C1411]/55" />
    </div>
  );
}
