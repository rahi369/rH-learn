/**
 * Prerender-only stub for AuthContext (aliased in vite.ssr.config.ts).
 * Public pages render in their signed-out state at build time, exactly as a
 * crawler / first-time visitor sees them. This keeps Firebase and the huge
 * curriculum data packs out of the SSR bundle. Never used in the client build.
 */
import React from 'react';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function isBootstrappedAdminEmail(): boolean {
  return false;
}

export function useAuth() {
  return {
    firebaseUser: null,
    profile: null,
    adminRole: null,
    authReady: true,
    isEmailVerified: false,
    signInWithGoogle: async () => {},
    registerWithEmail: async () => ({ verificationSent: false }),
    loginWithEmail: async () => {},
    resetPassword: async () => {},
    changePassword: async () => {},
    resendVerificationEmail: async () => {},
    refreshUserStatus: async () => {},
    logout: async () => {},
    saveUserProfile: async () => {},
    flushPendingOfflineSync: async () => 0,
  };
}
