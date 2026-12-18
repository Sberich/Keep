import { useEffect, useRef } from 'react';

/**
 * Syncs an open overlay/sub-view with browser history so pressing the
 * phone's hardware or gesture Back button closes the overlay instead of
 * exiting the web app.
 */
export function useBackNavigation(active: boolean, onBack: () => void) {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  const pushedRef = useRef(false);
  const poppedRef = useRef(false);

  useEffect(() => {
    if (active && !pushedRef.current) {
      window.history.pushState({ keepLayer: true }, '');
      pushedRef.current = true;
      poppedRef.current = false;
    } else if (!active && pushedRef.current) {
      pushedRef.current = false;
      if (!poppedRef.current) {
        window.history.back();
      }
      poppedRef.current = false;
    }
  }, [active]);

  useEffect(() => {
    function handlePopState() {
      if (!pushedRef.current) return;
      pushedRef.current = false;
      poppedRef.current = true;
      onBackRef.current();
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
}
