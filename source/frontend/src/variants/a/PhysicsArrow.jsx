export function PhysicsArrow({ from, to, color, dashed = false, outline }) {
  const [x, y] = to;
  const dx = x - from[0], dy = y - from[1];
  const length = Math.hypot(dx, dy);
  if (!length) return null;
  const ux = dx / length, uy = dy / length;
  const baseX = x - 10 * ux, baseY = y - 10 * uy;
  const head = `M ${baseX + 4.5 * uy} ${baseY - 4.5 * ux} L ${x} ${y} L ${baseX - 4.5 * uy} ${baseY + 4.5 * ux}`;
  return <g stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
    {outline && <path d={`M${from[0]} ${from[1]}L${x} ${y} ${head}`} stroke={outline} strokeWidth="5.5" />}
    <line x1={from[0]} y1={from[1]} x2={x} y2={y} strokeDasharray={dashed ? "5 5" : undefined} />
    <path d={head} />
  </g>;
}
