<script lang="ts">
  import { Badge } from "#lib/components/ui/badge/index.ts";
  import type { AppointmentStatus } from "#lib/types/clinic.ts";
  import { APPOINTMENT_STATUS_LABELS } from "#lib/constants/appointment.ts";
  import { statusTone } from "./status-tone.ts";
  let { status, deferred = false }: { status: AppointmentStatus; deferred?: boolean } = $props();
</script>

<Badge variant="outline" class="h-7 border-transparent px-3 font-medium {statusTone(status, deferred)}">
  {status === "checked_in" && deferred ? "過號暫停" : APPOINTMENT_STATUS_LABELS[status]}
</Badge>
