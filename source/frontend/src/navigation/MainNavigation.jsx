import { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useGame } from "@/lib/game";
import { useSfx } from "@/lib/sound";
import { NAV, currentDestination, navTo } from "./destinations";

const mobileItems = NAV.filter(item => item.mobile);

function NavigationLinks({ mobile = false, hasCapsules = false }) {
  const location = useLocation();
  const current = currentDestination(location);
  const play = useSfx();
  const items = mobile ? mobileItems : NAV;
  const linkClass = mobile ? "a-tab" : "a-navlink";
  const prefix = mobile ? "tab" : "nav";

  return items.map(item => {
    const active = item.id === current;
    const label = mobile ? item.mobileLabel ?? item.label : item.label;
    const name = item.label.startsWith(label) ? item.label : label + " (" + item.label + ")";
    return (
      <Link key={item.id} to={navTo(item, location)} onClick={() => play("tap")}
        className={linkClass + (active ? " active" : "")}
        data-testid={prefix + "-" + item.id + "-btn"}
        aria-current={active ? "page" : undefined} aria-label={mobile ? name : undefined}>
        {mobile ? <>
          <span className="relative">
            <item.icon size={21} aria-hidden="true" />
            {item.id === "shop" && hasCapsules && <span className="tab-dot" />}
          </span>
          <span className="mobile-nav-label">{label}</span>
        </> : <>
          <item.icon size={16} />
          {label}
        </>}
      </Link>
    );
  });
}

export function TopBar({ logo, children }) {
  return (
    <header className="a-top">
      <div className="topbar-inner">
        {logo}
        <nav className="desktop-nav" aria-label="Основная навигация">
          <NavigationLinks />
        </nav>
        {children}
      </div>
    </header>
  );
}

export function BottomNav() {
  const { capsules } = useGame();
  const navigation = useRef(null);
  useLayoutEffect(() => {
    const nav = navigation.current;
    const labels = Array.from(nav.querySelectorAll(".mobile-nav-label"));
    const fitLabels = () => {
      if (!nav.clientWidth) return;
      nav.toggleAttribute("data-compact-labels", labels.some(label => label.offsetWidth > label.parentElement.clientWidth));
    };
    fitLabels();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fitLabels);
    observer.observe(nav);
    for (const label of labels) observer.observe(label);
    return () => observer.disconnect();
  }, []);
  return (
    <nav ref={navigation} className="a-bottom mobile-nav" aria-label="Основная навигация">
      <NavigationLinks mobile hasCapsules={capsules > 0} />
    </nav>
  );
}
