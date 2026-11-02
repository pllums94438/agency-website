'use client';

import { StatsGl } from '@react-three/drei';

// Development only (`/?fps`): an fps/frame-time panel for checking the hero on real hardware.
// SceneCanvas imports this lazily behind a NODE_ENV check, so it never ships in production.
export default function DevStats() {
  // drei drops stats-gl's own fixed positioning when a className is given, so set it all here.
  return <StatsGl className="fixed top-20 right-4 z-50" />;
}
