import { useEffect } from 'react';

let activePortalLocks = 0;
let savedHtmlOverflow = '';
let savedBodyOverflow = '';
let savedBodyTouchAction = '';
let savedRootPointerEvents = '';

function acquireScrollAndRootLock(lockRoot: boolean) {
  if (typeof document === 'undefined') return;
  if (activePortalLocks === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    savedBodyTouchAction = document.body.style.touchAction;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
  }
  activePortalLocks += 1;

  if (lockRoot) {
    const rootEl = document.getElementById('root');
    if (rootEl) {
      const currentRootCount = Number(rootEl.dataset.overlayLockCount || '0');
      if (currentRootCount === 0) {
        savedRootPointerEvents = rootEl.style.pointerEvents;
        rootEl.setAttribute('inert', '');
        rootEl.setAttribute('aria-hidden', 'true');
        rootEl.style.pointerEvents = 'none';
      }
      rootEl.dataset.overlayLockCount = String(currentRootCount + 1);
    }
  }
}

function releaseScrollAndRootLock(lockRoot: boolean) {
  if (typeof document === 'undefined') return;
  if (lockRoot) {
    const rootEl = document.getElementById('root');
    if (rootEl) {
      const nextRootCount = Math.max(0, Number(rootEl.dataset.overlayLockCount || '1') - 1);
      rootEl.dataset.overlayLockCount = String(nextRootCount);
      if (nextRootCount === 0) {
        rootEl.removeAttribute('inert');
        rootEl.removeAttribute('aria-hidden');
        rootEl.style.pointerEvents = savedRootPointerEvents;
      }
    }
  }

  activePortalLocks = Math.max(0, activePortalLocks - 1);
  if (activePortalLocks === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    document.body.style.touchAction = savedBodyTouchAction;
  }
}

/**
 * Locks background scrolling, touch gestures, and pointer/keyboard focus
 * while an overlay (modal or mobile drawer) is open, restoring cleanly on close.
 */
export function useModalOverlayLock(
  isOpen: boolean,
  onClose?: () => void,
  options?: { lockRoot?: boolean; closeOnDesktopWidth?: number }
) {
  const lockRoot = options?.lockRoot ?? true;
  const closeOnDesktopWidth = options?.closeOnDesktopWidth;

  useEffect(() => {
    if (!isOpen) return;

    acquireScrollAndRootLock(lockRoot);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    const onResize = () => {
      if (closeOnDesktopWidth && window.innerWidth >= closeOnDesktopWidth && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    if (closeOnDesktopWidth) {
      window.addEventListener('resize', onResize);
    }

    return () => {
      releaseScrollAndRootLock(lockRoot);
      window.removeEventListener('keydown', onKeyDown);
      if (closeOnDesktopWidth) {
        window.removeEventListener('resize', onResize);
      }
    };
  }, [isOpen, onClose, lockRoot, closeOnDesktopWidth]);
}
