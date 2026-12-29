export type CorporateEventName =
  | 'division_select'
  | 'initiative_click'
  | 'corporate_inquiry_attempt'
  | 'navigation_cta'
  | 'stage_mode_change'
  | 'video_slot_open'
  | 'video_preview_test';

export interface CorporateEventRecord {
  event: CorporateEventName;
  payload: Record<string, string | number | boolean>;
  path: string;
  timestamp: string;
}

declare global {
  interface Window {
    __BDE_EVENTS__?: CorporateEventRecord[];
  }
}

export function trackCorporateEvent(
  event: CorporateEventName,
  payload: Record<string, string | number | boolean> = {}
) {
  if (typeof window === 'undefined') return;
  if (!window.__BDE_EVENTS__) window.__BDE_EVENTS__ = [];
  window.__BDE_EVENTS__.push({
    event,
    payload,
    path: window.location.pathname,
    timestamp: new Date().toISOString(),
  });
}
