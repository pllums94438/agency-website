// §6.4, R10: the scene's colours come from the hex `--color-3d-*` tokens (globals.css), read once
// at mount. THREE.Color can't parse OKLCH, which is why these tokens are hex.
export interface SceneColors {
  node: string;
  edge: string;
  particle: string;
}

export function readSceneColors(): SceneColors {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return {
    node: read('--color-3d-node'),
    edge: read('--color-3d-edge'),
    particle: read('--color-3d-particle'),
  };
}
