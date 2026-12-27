import { useWindowDimensions } from 'react-native';

// Sizes in the code are written for a phone this wide. Narrower phones get
// slightly smaller text, down to 85%. Wider phones keep the written size.
const DESIGN_WIDTH = 412;
const MIN_SCALE = 0.85;

// Returns a function that scales a size to the current window width. It is a
// hook so sizes update if the window changes: rotation, split screen, or a
// foldable opening. A value read once at startup would go stale.
export function useCalcSize() {
  const { width } = useWindowDimensions();
  const scale = Math.min(1, Math.max(MIN_SCALE, width / DESIGN_WIDTH));

  return (size: number) => Math.round(size * scale * 10) / 10;
}
