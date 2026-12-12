import type Phaser from "phaser";

/** Fullscreen can resize the host without a window resize event. */
export function observeGameSize(game: Phaser.Game, host: HTMLElement) {
  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!game.isBooted || width <= 0 || height <= 0) return;
      if (game.scale.width !== width || game.scale.height !== height) {
        game.scale.resize(width, height);
      }
    });
  });
  observer.observe(host);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
