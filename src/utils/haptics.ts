/**
 * 모바일 기기 미세 햅틱 피드백 유틸리티 (미지원 환경에서는 안전하게 무시)
 */
export function triggerHaptic(durationMs = 10): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // ignore unsupported environments
  }
}
