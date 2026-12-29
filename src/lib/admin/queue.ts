import type { QueueAppointmentItem, QueueGroup } from '../types/clinic.ts';

type QueueKeyed = { queue_number?: unknown; queue_position?: unknown } | Record<string, unknown>;
/** 候診順序：過號延後者依插入位置，其餘依號碼；未配號者最後。 */
export function queueKey(row: QueueKeyed): number {
  return Number(row.queue_position ?? row.queue_number ?? Infinity);
}

/** 插到第 count 位之後的位置，與後端 position_after 一致；沒有其他人候診時回 null。 */
export function positionAfter(waitingKeys: number[], count: number): number | null {
  const keys = waitingKeys.filter(Number.isFinite).sort((a, b) => a - b);
  if (!keys.length) return null;
  const index = Math.min(count, keys.length), previous = keys[index - 1];
  return (previous + Math.min(Math.floor(previous) + 1, keys[index] ?? Infinity)) / 2;
}

/** 與叫號端點一致：依候診順序，再依預約時間。 */
export function queueOrder(a: QueueAppointmentItem, b: QueueAppointmentItem): number {
  return queueKey(a) - queueKey(b) || a.appointment_time.localeCompare(b.appointment_time);
}

export function receptionGroup(group: QueueGroup) {
  return {
    ...group,
    arrivals: group.appointments.filter(a => a.status === 'confirmed').sort((a, b) => a.appointment_time.localeCompare(b.appointment_time) || queueOrder(a, b)),
    waiting: group.appointments.filter(a => a.status === 'checked_in' && !a.queue_deferred).sort(queueOrder),
    deferred: group.appointments.filter(a => a.status === 'checked_in' && a.queue_deferred).sort(queueOrder),
    serving: group.appointments.filter(a => a.status === 'in_progress').sort(queueOrder),
    ended: group.appointments.filter(a => ['completed', 'cancelled', 'no_show'].includes(a.status)),
  };
}
