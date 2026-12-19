import { useEffect, useId, useRef, useState } from "react";
import { artImg } from "@/lib/artifacts";

const artwork = artImg("tuning");
// The cutouts contain only the painted sound arcs in the 512 px illustration.
const waveWindows = "M128 54H211V222H128Z M312 82H393V247H312Z";

export function TuningForkGift() {
  const id = useId();
  const picture = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const image = picture.current;
    if (!image?.decode || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    let active = true;
    image.decode().then(() => {
      if (active) setReady(true);
    }, () => { /* The still illustration remains the fallback. */ });
    return () => { active = false; };
  }, []);

  return <figure className="shop-object-stage shop-purchase-art" aria-hidden="true" data-testid="tuning-purchase-art">
    <div className="shop-purchase-picture shop-tuning-picture" data-ready={ready || undefined}>
      <img ref={picture} className="shop-tuning-still" src={artwork} width="512" height="512" alt="" />
      {ready && <svg className="shop-tuning-scene" viewBox="0 0 512 512">
        <defs>
          <image id={id} href={artwork} width="512" height="512" />
          <clipPath id={id + "-object"}>
            <path clipRule="evenodd" d={"M0 0H512V512H0Z " + waveWindows} />
          </clipPath>
          <clipPath id={id + "-waves"}><path d={waveWindows} /></clipPath>
        </defs>
        <use href={"#" + id} clipPath={"url(#" + id + "-object)"} />
        <use href={"#" + id} className="shop-tuning-waves" clipPath={"url(#" + id + "-waves)"} />
      </svg>}
    </div>
  </figure>;
}
