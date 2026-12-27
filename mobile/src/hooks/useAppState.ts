import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

// Runs onForeground each time the app comes back to the front, for example when
// the user returns from the phone's settings. Use it only in screens that need it.
export default function useAppState({ onForeground }: { onForeground: () => void }) {
  // Keeps the latest function without listening again on every render.
  const onForegroundRef = useRef(onForeground);
  onForegroundRef.current = onForeground;

  useEffect(() => {
    const listener = AppState.addEventListener('change', appState => {
      if (appState === 'active') {
        onForegroundRef.current();
      }
    });
    return () => listener.remove();
  }, []);
}
