import type { SlideTransition } from '@open-slide/core';

/**
 * Họ chuyển trang của khoá học: một DNA duy nhất (fade-in đè lên trang cũ đang được giữ nguyên, nhích rất nhẹ).
 * Theo slide-authoring/references/transitions.md: 200–280 ms, ease-out khi vào, biên độ ≤ 12 px, trang cũ giữ opacity 1
 * (framework bỏ qua opacity của `exit`) nên không bao giờ lộ nền hay nháy.
 *
 * Dùng trong deck:
 *   import { kitTransition, kitCoverTransition } from '../../kit';
 *   export const transition = kitTransition;     // mặc định cho cả deck
 *   Cover.transition = kitCoverTransition;       // (tuỳ chọn) bìa dùng bản "settle"
 */
const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const HOLD: Keyframe[] = [{ opacity: 1 }, { opacity: 1 }];

/** RISE: trang mới nhích lên 8 px khi hiện ra. Mặc định cho mọi trang. */
export const kitTransition: SlideTransition = {
  duration: 260,
  exit: { duration: 260, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 260,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

/** SETTLE: cho bìa và trang mở chương: nhích 12 px kèm chút nhoè. */
export const kitCoverTransition: SlideTransition = {
  duration: 280,
  exit: { duration: 280, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 280,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' },
      { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
    ],
  },
};
