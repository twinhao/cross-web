<script lang="ts">
  import { onMount } from "svelte";
  import { calendarEvents } from "#lib/admin/appointment-calendar.ts";
  import { appointmentEnd, minutes } from "#lib/admin/scheduling.ts";
  import { APPOINTMENT_STATUS_LABELS } from "#lib/constants/appointment.ts";
  import type { ApiAppointment } from "#lib/types/clinic.ts";
  import { statusEvent } from "./status-tone.ts";

  /** 今日工作台的橫向時間軸：一列一位人員，色塊即預約狀態。寬螢幕才顯示，手機使用下方清單。 */
  let { appointments, staff, fallbackDuration, onSelect }: {
    appointments: ApiAppointment[];
    staff: { id: string; name: string }[];
    fallbackDuration: number;
    onSelect: (a: ApiAppointment) => void;
  } = $props();

  const active = $derived(appointments.filter((a) => a.status !== "cancelled"));
  const lanes = $derived(
    [...staff, ...(active.some((a) => !a.staff_id) ? [{ id: "none", name: "未指定人員" }] : [])]
      .filter((person, i, all) => all.findIndex((p) => p.id === person.id) === i)
      .map((person) => ({
        ...person,
        events: calendarEvents(active.filter((a) => (a.staff_id ?? "none") === person.id), fallbackDuration),
      })),
  );
  const first = $derived(Math.max(0, Math.min(9, ...active.map((a) => Math.floor(minutes(a.appointment_time) / 60)))));
  const last = $derived(Math.min(24, Math.max(18, ...active.map((a) => Math.ceil((minutes(a.appointment_time) + (a.duration_minutes ?? fallbackDuration)) / 60)))));
  const span = $derived((last - first) * 60);
  const left = (minute: number) => ((minute - first * 60) / span) * 100;

  let now = $state<number | null>(null);
  onMount(() => {
    const tick = () => {
      now = minutes(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" }));
    };
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  });
  const nowLeft = $derived(now !== null && now >= first * 60 && now <= last * 60 ? left(now) : null);
</script>

<section aria-label="今天的時間軸" class="hidden max-h-72 overflow-auto rounded-2xl border bg-card md:block">
  <!-- 每小時至少 6.5rem，半小時的預約才放得下時間與姓名；放不下時橫向捲動、人員欄固定 -->
  <div style:min-width={`${8.5 + (last - first) * 6.5}rem`}>
    <div aria-hidden="true" class="sticky top-0 z-30 grid grid-cols-[8.5rem_minmax(0,1fr)] border-b bg-card text-xs text-muted-foreground">
      <span class="sticky left-0 z-20 bg-card"></span>
      <div class="flex">
        {#each Array.from({ length: last - first }, (_, i) => first + i) as hour (hour)}<span class="flex-1 border-l py-2.5 pl-2 tabular-nums">{String(hour).padStart(2, "0")}:00</span>{/each}
      </div>
    </div>
    {#each lanes as lane (lane.id)}
      {@const depth = Math.max(1, ...lane.events.map((e) => e.lanes))}
      <div class="grid grid-cols-[8.5rem_minmax(0,1fr)] border-b last:border-b-0">
        <p class="sticky left-0 z-20 flex items-center border-r bg-card px-4 text-sm font-medium" title={lane.name}><span class="truncate">{lane.name}</span></p>
        <div
          class="relative"
          style:height={`${depth * 3.25 + 0.25}rem`}
          style:background-image={`repeating-linear-gradient(to right, var(--border) 0 1px, transparent 1px ${100 / (last - first)}%)`}
        >
          {#each lane.events as event (event.appointment.id)}
            {@const a = event.appointment}
            <button
              type="button"
              class="absolute flex min-w-0 flex-col justify-center overflow-hidden rounded-lg pr-0.5 pl-2.5 text-left text-xs leading-[1.125rem] transition-[filter] hover:brightness-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring {statusEvent(a.status, a.queue_deferred)}"
              aria-label={`時間軸 ${a.appointment_time.slice(0, 5)}–${appointmentEnd(a, fallbackDuration)} ${a.patient_name}，${a.service_name ?? "一般預約"}，${APPOINTMENT_STATUS_LABELS[a.status]}`}
              title={`${a.appointment_time.slice(0, 5)}–${appointmentEnd(a, fallbackDuration)} ${a.patient_name}，${a.service_name ?? "一般預約"}`}
              style:left={`calc(${left(event.start)}% + 2px)`}
              style:width={`calc(${((event.end - event.start) / span) * 100}% - 3px)`}
              style:top={`${event.lane * 3.25 + 0.25}rem`}
              style:height="3rem"
              onclick={() => onSelect(a)}
            >
              <span class="truncate font-semibold tabular-nums">{a.appointment_time.slice(0, 5)}</span>
              <span class="overflow-hidden whitespace-nowrap">{a.patient_name}</span>
            </button>
          {/each}
          {#if nowLeft !== null}<span aria-hidden="true" class="pointer-events-none absolute inset-y-0 w-0.5 bg-destructive" style:left={`${nowLeft}%`}></span>{/if}
        </div>
      </div>
    {/each}
  </div>
</section>
