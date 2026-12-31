/**
 * Build-time prerender entry (SSG for public routes only).
 *
 * Used by scripts/prerender.mjs after `vite build --ssr`. Renders the real
 * public pages to static HTML so Google/social crawlers see the actual
 * landing content instead of an empty <div id="root">.
 *
 * The client still boots with createRoot().render() (src/main.tsx), which
 * replaces this markup — there is no hydration, so no hydration mismatch.
 * Authenticated/admin routes are intentionally NOT prerendered.
 */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { AboutDeveloperPage } from './pages/AboutDeveloperPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';

export function render(url: string): string {
  return renderToString(
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <StaticRouter location={url}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutDeveloperPage />} />
              <Route path="/developer" element={<AboutDeveloperPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/verify" element={<VerifyCertificatePage />} />
            </Routes>
          </StaticRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
