const TH = {
  a: { v: "#00E5FF", a: "#FFB830", text: "#F1F5F9", font: "'Unbounded', sans-serif", fs: 13, body: "rgba(255,255,255,.12)", stroke: "rgba(255,255,255,.4)" },
  b: { v: "#1F2421", a: "#00A8CC", text: "#1F2421", font: "'Caveat', cursive", fs: 20, body: "#FFFEFA", stroke: "#1F2421" },
};

function Arrow({ x1, x2, y, color, label, th }) {
  const dir = x2 > x1 ? 1 : -1;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2 - dir * 8} y2={y} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path d={`M${x2},${y} L${x2 - dir * 12},${y - 7} L${x2 - dir * 12},${y + 7} Z`} fill={color} />
      <text x={(x1 + x2) / 2} y={y - 10} textAnchor="middle" fill={color} fontFamily={th.font} fontSize={th.fs} fontWeight="700">{label}</text>
    </g>
  );
}

function Row({ y, title, brake, th }) {
  return (
    <g>
      <text x="0" y={y + 5} fill={th.text} fontFamily={th.font} fontSize={th.fs}>{title}</text>
      <rect x="128" y={y - 13} width="34" height="26" rx="6" fill={th.body} stroke={th.stroke} strokeWidth="1.5" />
      <Arrow x1={172} x2={262} y={y - 2} color={th.v} label="υ" th={th} />
      {brake ? (
        <Arrow x1={262} x2={182} y={y + 26} color={th.a} label="a" th={th} />
      ) : (
        <Arrow x1={172} x2={232} y={y + 26} color={th.a} label="a" th={th} />
      )}
    </g>
  );
}

function DirectionStudy() {
  return <div className="motion-directions" data-testid="vectors-diagram">
    <div className="motion-directions-plates">
      {[
        { title:"Разгон вправо", desc:"Скорость и ускорение тележки направлены вправо." },
        { title:"Торможение", brake:true, desc:"Тележка едет вправо, ускорение направлено влево." },
        { title:"Разгон влево", left:true, desc:"Тележка едет влево, ускорение тоже направлено влево." },
      ].map(({title, desc, brake, left}) => <div key={title} className="motion-direction-plate">
        <p>{title}</p>
        <svg viewBox="0 0 252 120" role="img" aria-label={desc}>
          <path className="motion-direction-rail" d="M23 109H231" />
          <image href="/art/lesson-plates/purple-cart.webp" x="72" y="68" width="108" height="41" aria-hidden="true" />
          <path className="motion-direction-speed" d={left ? "M126 21H47m9 -6 -9 6 9 6" : "M126 21H205m-9 -6 9 6-9 6"} />
          <path className="motion-direction-accel" d={brake || left ? "M126 47H62" : "M126 47H190"} />
          <path className="motion-direction-accel-head" d={brake || left ? "M71 41l-9 6 9 6" : "M181 41l9 6-9 6"} />
        </svg>
      </div>)}
    </div>
    <ul className="motion-direction-key" aria-label="Обозначения">
      <li>Скорость</li><li>Ускорение</li>
    </ul>
  </div>;
}

export function Vectors({ theme = "a" }) {
  if (theme === "study") return <DirectionStudy />;
  const th = TH[theme];
  return (
    <svg viewBox="0 0 300 150" className="w-full max-w-[360px]" role="img" aria-label="Направления скорости и ускорения при разгоне и торможении" data-testid="vectors-diagram">
      <Row y={30} title="разгон" th={th} />
      <Row y={104} title="торможение" brake th={th} />
    </svg>
  );
}
