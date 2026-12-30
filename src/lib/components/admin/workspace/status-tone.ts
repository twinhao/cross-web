import type { AppointmentStatus } from "../../../types/clinic.ts";

/** 後台共用的預約狀態色：標籤、時間軸、日曆與清單一致，看顏色就知道進度。 */
const TONES: Record<AppointmentStatus, string> = {
  confirmed: "bg-event-sky text-foreground",
  checked_in: "bg-event-sun text-foreground",
  in_progress: "bg-primary text-primary-foreground",
  completed: "bg-event-mint text-foreground",
  no_show: "bg-event-rose text-foreground",
  cancelled: "bg-muted text-foreground/75",
};

/** 行事曆上的時段：同一組狀態色，再加左側色條（標籤與數字不加）。 */
const EVENTS: Partial<Record<AppointmentStatus, string>> = {
  confirmed: "event-sky text-foreground",
  checked_in: "event-sun text-foreground",
  completed: "event-mint text-foreground",
  no_show: "event-rose text-foreground",
};

/** 過號暫停仍是已報到，以虛線框區分，不另用一種顏色。 */
export function statusTone(status: AppointmentStatus, deferred = false): string {
  return status === "checked_in" && deferred
    ? "border border-dashed border-foreground/50 bg-card text-foreground"
    : TONES[status];
}

/** 清單左側色條的顏色變數。 */
export function statusBar(status: AppointmentStatus, deferred = false): string {
  if (status === "checked_in" && deferred) return "var(--muted-foreground)";
  return { confirmed: "var(--event-sky-bar)", checked_in: "var(--event-sun-bar)", in_progress: "var(--primary)", completed: "var(--event-mint-bar)", no_show: "var(--event-rose-bar)", cancelled: "var(--border)" }[status];
}

export function statusEvent(status: AppointmentStatus, deferred = false): string {
  return (!(status === "checked_in" && deferred) && EVENTS[status]) || statusTone(status, deferred);
}
