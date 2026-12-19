import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { artImg } from "@/lib/artifacts";

const artwork = "/art/objects-transparent-20261107/purchase/";

export function LavaLampGift() {
  const reducedMotion = useReducedMotion();
  const layers = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reducedMotion) return;
    let active = true;
    const images = [...layers.current.querySelectorAll("img")];
    Promise.all(images.map(image => image.decode?.())).then(() => {
      if (active) setReady(true);
    }, () => { /* The original lamp stays visible if either layer fails. */ });
    return () => { active = false; };
  }, [reducedMotion]);

  return <figure className="shop-object-stage shop-purchase-art" aria-hidden="true" data-testid="lava-purchase-art">
    <div className="shop-purchase-picture shop-lava-picture" data-ready={(ready && !reducedMotion) || undefined}>
      <img className="shop-lava-still" src={artImg("lava")} width="512" height="512" alt="" />
      {!reducedMotion && <div className="shop-lava-layers" ref={layers}>
        <img className="shop-lava-glass" src={artwork + "lava-glass-512.webp"} width="512" height="512" alt="" />
        <div className="shop-lava-travel">
          <img src={artwork + "lava-wax-drop.webp"} width="48" height="52" alt="" />
        </div>
      </div>}
    </div>
  </figure>;
}
