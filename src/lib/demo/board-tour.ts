import type { DisplayAppointment, DisplayBoard } from "../types/clinic.ts";
import { demoDay, TOUR_NAMES, TOUR_STAFF } from "./data.ts";

/** 看板動畫示範：叫號 → 過號延後 2 位 → 插回後再叫到。只供播放，不讀寫示範院所的資料。 */
export function boardTour(facility_name: string | null): DisplayBoard[] {
  const ticket = (n: number, status: DisplayAppointment["status"] = "checked_in", requeued = false): DisplayAppointment =>
    ({ queue_number: n, masked_name: TOUR_NAMES[n - 12], status, requeued });
  const frame = (current: number, serving: boolean, waiting: DisplayAppointment[]): DisplayBoard => ({
    enabled: true, facility_name, date: demoDay(),
    groups: [{ staff_name: TOUR_STAFF, current_number: current, waiting_count: waiting.length, estimated_wait_minutes: waiting.length * 10,
      appointments: [...(serving ? [ticket(current, "in_progress")] : []), ...waiting] }],
  });
  const back = ticket(13, "checked_in", true);
  return [
    frame(12, true, [ticket(13), ticket(14), ticket(15), ticket(16), ticket(17)]),
    frame(13, true, [ticket(14), ticket(15), ticket(16), ticket(17)]),
    frame(12, false, [ticket(14), ticket(15), back, ticket(16), ticket(17)]),
    frame(14, true, [ticket(15), back, ticket(16), ticket(17)]),
    frame(15, true, [back, ticket(16), ticket(17)]),
    frame(13, true, [ticket(16), ticket(17)]),
  ];
}
