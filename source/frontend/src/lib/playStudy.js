// Время модели идёт по показанным кадрам. Если вкладка уснула или кадр
// задержался, не перескакиваем одним рывком через несколько наблюдений.
export function playStudy(duration, draw) {
  let elapsed = 0, previous, frame;
  function tick(now) {
    const delta = now - (previous ?? now);
    previous = now;
    elapsed += Math.min(50, Math.max(0, delta));
    draw(Math.min(1, elapsed / duration));
    if (elapsed < duration) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
