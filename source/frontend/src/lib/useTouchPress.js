import { useEffect, useState } from "react";

// Кнопки, которым нужен отклик на касание: акцентные действия, ghost-кнопки ЦТ
// и урока, варианты ответа, «подсказка» и кнопки профиля. Один делегированный
// обработчик покрывает их и ссылки внутри asChild-кнопок.
const PRESS_TARGETS = ".study-next, .a-btn, .a-iconbtn, .ct-secondary, .lesson-back, .a-opt, .answer-sign, .study-hint-toggle, .lesson-term-close, .hud-profile, .profile-dialog button:not([role='switch'])";

export function useTouchPress(disabled = false) {
  const [pressedPointerId, setPressedPointerId] = useState(null);
  const release = ({ pointerId }) => setPressedPointerId(current => current === pointerId ? null : current);

  return {
    "data-touch-pressed": pressedPointerId !== null && !disabled ? "" : undefined,
    onPointerDown(event) {
      if (!disabled && event.pointerType === "touch" && event.isPrimary) setPressedPointerId(event.pointerId);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };
}

export function useTouchPressDelegation() {
  useEffect(() => {
    let pressed = null;
    // Снимаем отметку только со своей кнопки: data-touch-pressed ставят ещё и
    // поштучные хуки на кнопках со своими классами, их трогать нельзя.
    const clear = () => {
      pressed?.target.removeAttribute("data-touch-pressed");
      pressed = null;
    };
    const release = ({ pointerId }) => {
      if (pressed?.pointerId === pointerId) clear();
    };
    const start = event => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      clear();
      const target = event.target.closest?.(PRESS_TARGETS);
      if (!target || target.matches(":disabled, [aria-disabled='true']")) return;
      target.setAttribute("data-touch-pressed", "");
      pressed = { target, pointerId: event.pointerId };
    };

    document.addEventListener("pointerdown", start, true);
    document.addEventListener("pointerup", release, true);
    document.addEventListener("pointercancel", release, true);
    return () => {
      clear();
      document.removeEventListener("pointerdown", start, true);
      document.removeEventListener("pointerup", release, true);
      document.removeEventListener("pointercancel", release, true);
    };
  }, []);
}
