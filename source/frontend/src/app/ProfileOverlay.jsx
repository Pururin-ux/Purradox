import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProfileA, ProfileLauncher } from "@/variants/a/ProfileA";

export default function ProfileOverlay({ routedOpen, children }) {
  const navigate = useNavigate();
  const trigger = useRef(null);
  const pending = useRef(false);
  const [opening, setOpening] = useState(false);
  const clearOpening = useCallback(() => {
    pending.current = false;
    setOpening(false);
  }, []);
  const launch = useCallback((button, backgroundLocation) => {
    if (pending.current) return;
    pending.current = true;
    trigger.current = button;
    // Show the dialog during the click; the router updates the URL in a transition.
    setOpening(true);
    navigate("/profile", { state: { backgroundLocation } });
  }, [navigate]);

  useEffect(() => {
    if (routedOpen) clearOpening();
  }, [routedOpen, clearOpening]);
  useEffect(() => {
    window.addEventListener("popstate", clearOpening);
    return () => window.removeEventListener("popstate", clearOpening);
  }, [clearOpening]);

  return <ProfileLauncher.Provider value={launch}>
    {children}
    {(routedOpen || opening) && <ProfileA open onOpenChange={open => {
      if (!open) { clearOpening(); navigate(-1); }
    }} onCloseAutoFocus={event => {
      event.preventDefault();
      requestAnimationFrame(() => {
        const button = trigger.current?.isConnected ? trigger.current : document.querySelector('[data-testid="hud-user-level"]');
        button?.focus({ preventScroll: true });
      });
    }} />}
  </ProfileLauncher.Provider>;
}
