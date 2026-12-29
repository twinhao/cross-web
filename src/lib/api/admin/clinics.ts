import type { SchedulePresets } from "../../schedule-presets.ts";
import { api } from "../client.ts";
import type {
  FacilityGallery,
  MedicalFacility,
  MedicalFacilityCreate,
  MedicalFacilityUpdate,
  FacilitySubscriptionUpdate,
  ApiStaff,
  ApiStaffCreate,
  ApiStaffUpdate,
  ApiResource,
  ApiService,
  ApiServiceCreate,
  ApiServiceUpdate,
  ApiAppointment,
  ApiAppointmentCreate,
  ApiAppointmentUpdate,
  ApiPatientListItem,
  ApiPatientDetail,
  ApiPatientUpdate,
  ApiStaffService,
  ApiStaffServiceCreate,
  ApiStaffLeave,
  ApiStaffLeaveCreate,
  ApiStaffLeaveUpdate,
  ApiSchedule,
  ApiScheduleCreate,
  ApiScheduleUpdate,
  ApiScheduleBatchCreate,
  ApiScheduleBatchResult,
  Announcement,
  AnnouncementCreate,
  AnnouncementUpdate,
  FacilityAnalytics,
  VisitorCount,
  DoctorDurations,
  QueueBoard,
  QueueCallNextRequest,
  QueueCallNextResult,
} from "../../types/clinic.ts";

const BASE_PATH = "/api/v1/medical-facilities";

export const adminClinicsApi = {
  // ========== 醫療單位 ==========

  list: () => api.get<MedicalFacility[]>(`${BASE_PATH}/`),

  get: (id: string) => api.get<MedicalFacility>(`${BASE_PATH}/${id}`),

  create: (data: MedicalFacilityCreate) =>
    api.post<MedicalFacility>(`${BASE_PATH}/`, data),

  update: (id: string, data: MedicalFacilityUpdate) =>
    api.patch<MedicalFacility>(`${BASE_PATH}/${id}`, data),

  delete: (id: string) => api.delete<void>(`${BASE_PATH}/${id}`),

  // ========== 院所 Logo ==========

  uploadLogo: (id: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return api.post<MedicalFacility>(`${BASE_PATH}/${id}/logo`, fd);
  },

  deleteLogo: (id: string) =>
    api.delete<MedicalFacility>(`${BASE_PATH}/${id}/logo`),

  photos: {
    get: (id: string) => api.get<FacilityGallery>(`${BASE_PATH}/${id}/photos`),
    upload: (id: string, file: File) => {
      const data = new FormData();
      data.append("file", file);
      return api.post<FacilityGallery>(`${BASE_PATH}/${id}/photos`, data);
    },
    update: (id: string, revision: string, photos: { id: string; caption: string }[]) =>
      api.patch<FacilityGallery>(`${BASE_PATH}/${id}/photos`, { revision, photos }),
    remove: (id: string, photoId: string) =>
      api.delete<FacilityGallery>(`${BASE_PATH}/${id}/photos/${photoId}`),
  },

  // ========== 公告 ==========

  announcements: {
    list: (facilityId: string) =>
      api.get<Announcement[]>(`${BASE_PATH}/${facilityId}/announcements`),
    create: (facilityId: string, data: AnnouncementCreate) =>
      api.post<Announcement>(`${BASE_PATH}/${facilityId}/announcements`, data),
    update: (facilityId: string, id: string, data: AnnouncementUpdate) =>
      api.patch<Announcement>(
        `${BASE_PATH}/${facilityId}/announcements/${id}`,
        data,
      ),
    delete: (facilityId: string, id: string) =>
      api.delete<void>(`${BASE_PATH}/${facilityId}/announcements/${id}`),
  },

  // ========== 訂閱（superadmin only） ==========

  updateSubscription: (id: string, data: FacilitySubscriptionUpdate) =>
    api.patch<MedicalFacility>(`${BASE_PATH}/${id}/subscription`, data),

  // 一鍵試用 30 天（facility_admin 自助；限每院所一次，已用過回 409）
  startTrial: (id: string) =>
    api.post<MedicalFacility>(`${BASE_PATH}/${id}/start-trial`),

  // ========== 客戶分析（付費功能：pro / 試用） ==========

  analytics: (
    id: string,
    params?: { range?: number; granularity?: "day" | "week" | "month" },
  ) => {
    const sp = new URLSearchParams();
    if (params?.range) sp.append("range", String(params.range));
    if (params?.granularity) sp.append("granularity", params.granularity);
    const q = sp.toString();
    return api.get<FacilityAnalytics>(
      `${BASE_PATH}/${id}/analytics${q ? `?${q}` : ""}`,
    );
  },

  // 訪客人數（所有方案皆可看；不掛付費 gating）
  visitorCount: (id: string, params?: { range?: number }) =>
    api.get<VisitorCount>(
      `${BASE_PATH}/${id}/analytics/visitor-count?range=${params?.range ?? 30}`,
    ),

  // 醫師看診時間統計（進階叫號：pro / 試用）
  doctorDurations: (id: string, params?: { range?: number }) =>
    api.get<DoctorDurations>(
      `${BASE_PATH}/${id}/analytics/doctor-durations?range=${params?.range ?? 30}`,
    ),

  // ========== 單位設定 ==========

  settings: {
    get: (facilityId: string) =>
      api.get<{ business_hours: Record<string, unknown> | null; slot_duration: number; schedule_presets?: SchedulePresets | null }>(
        `${BASE_PATH}/${facilityId}/settings`
      ),

    update: (facilityId: string, data: { business_hours?: unknown; slot_duration?: number; schedule_presets?: SchedulePresets | null }) =>
      api.patch<{ business_hours: Record<string, unknown> | null; slot_duration: number; schedule_presets?: SchedulePresets | null }>(
        `${BASE_PATH}/${facilityId}/settings`,
        data
      ),
  },

  // ========== 職員（包含醫師、美容師、治療師等） ==========

  staff: {
    list: (facilityId: string) =>
      api.get<ApiStaff[]>(`${BASE_PATH}/${facilityId}/staff`),

    get: (facilityId: string, staffId: string) =>
      api.get<ApiStaff>(`${BASE_PATH}/${facilityId}/staff/${staffId}`),

    create: (facilityId: string, data: ApiStaffCreate) =>
      api.post<ApiStaff>(`${BASE_PATH}/${facilityId}/staff`, data),

    update: (facilityId: string, staffId: string, data: ApiStaffUpdate) =>
      api.patch<ApiStaff>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}`,
        data
      ),

    delete: (facilityId: string, staffId: string) =>
      api.delete<void>(`${BASE_PATH}/${facilityId}/staff/${staffId}`),

    uploadAvatar: (facilityId: string, staffId: string, file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return api.post<ApiStaff>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/avatar`,
        formData,
      );
    },
  },

  // ========== 服務項目 ==========

  services: {
    list: (facilityId: string) =>
      api.get<ApiService[]>(`${BASE_PATH}/${facilityId}/services`),

    get: (facilityId: string, serviceId: string) =>
      api.get<ApiService>(`${BASE_PATH}/${facilityId}/services/${serviceId}`),

    create: (facilityId: string, data: ApiServiceCreate) =>
      api.post<ApiService>(`${BASE_PATH}/${facilityId}/services`, data),

    update: (facilityId: string, serviceId: string, data: ApiServiceUpdate) =>
      api.patch<ApiService>(
        `${BASE_PATH}/${facilityId}/services/${serviceId}`,
        data
      ),

    delete: (facilityId: string, serviceId: string) =>
      api.delete<void>(`${BASE_PATH}/${facilityId}/services/${serviceId}`),
  },

  // ========== 診間與設備 ==========

  resources: {
    list: (facilityId: string) =>
      api.get<ApiResource[]>(`${BASE_PATH}/${facilityId}/resources`),
    create: (facilityId: string, data: { name: string; category: string }) =>
      api.post<ApiResource>(`${BASE_PATH}/${facilityId}/resources`, data),
    update: (facilityId: string, resourceId: string, data: Partial<Pick<ApiResource, "name" | "category" | "is_active">>) =>
      api.patch<ApiResource>(`${BASE_PATH}/${facilityId}/resources/${resourceId}`, data),
  },

  // ========== 預約 ==========

  appointments: {
    // 後台代訂（現場/電話）；不受 online_booking 付費限制
    create: (facilityId: string, data: ApiAppointmentCreate) =>
      api.post<ApiAppointment>(`${BASE_PATH}/${facilityId}/appointments`, data),

    list: (facilityId: string, params?: { date?: string; start_date?: string; end_date?: string; status?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.date) searchParams.append("date", params.date);
      if (params?.start_date) searchParams.append("start_date", params.start_date);
      if (params?.end_date) searchParams.append("end_date", params.end_date);
      if (params?.status) searchParams.append("status", params.status);
      const query = searchParams.toString();
      return api.get<ApiAppointment[]>(
        `${BASE_PATH}/${facilityId}/appointments${query ? `?${query}` : ""}`
      );
    },

    get: (facilityId: string, appointmentId: string) =>
      api.get<ApiAppointment>(
        `${BASE_PATH}/${facilityId}/appointments/${appointmentId}`
      ),

    update: (
      facilityId: string,
      appointmentId: string,
      data: ApiAppointmentUpdate
    ) =>
      api.patch<ApiAppointment>(
        `${BASE_PATH}/${facilityId}/appointments/${appointmentId}`,
        data
      ),

    cancel: (facilityId: string, appointmentId: string) =>
      api.patch<ApiAppointment>(
        `${BASE_PATH}/${facilityId}/appointments/${appointmentId}`,
        { status: "cancelled" }
      ),
  },

  // ========== 患者檔案 / 就診時間軸（所有方案；院所基本營運，不做 gating） ==========

  patients: {
    /** 患者清單；q 同時比對姓名 / 電話 / 身分證，依最近就診日排序 */
    list: (
      facilityId: string,
      params?: { q?: string; include_inactive?: boolean; limit?: number; offset?: number },
    ) => {
      const sp = new URLSearchParams();
      if (params?.q) sp.append("q", params.q);
      if (params?.include_inactive) sp.append("include_inactive", "true");
      if (params?.limit) sp.append("limit", String(params.limit));
      if (params?.offset) sp.append("offset", String(params.offset));
      const query = sp.toString();
      return api.get<ApiPatientListItem[]>(
        `${BASE_PATH}/${facilityId}/patients${query ? `?${query}` : ""}`,
      );
    },

    /** 患者檔案：基本資料 + 就診彙總 + 完整時間軸（一支請求回全部） */
    get: (facilityId: string, patientId: string) =>
      api.get<ApiPatientDetail>(`${BASE_PATH}/${facilityId}/patients/${patientId}`),

    /** 更新註記（過敏 / 病史 / 聯絡方式 / 偏好醫師）；需院所管理權限 */
    update: (facilityId: string, patientId: string, data: ApiPatientUpdate) =>
      api.patch<ApiPatientDetail>(
        `${BASE_PATH}/${facilityId}/patients/${patientId}`,
        data,
      ),
  },

  // ========== 叫號/報到（付費功能：standard 以上 / 試用；方案不足 403） ==========

  queue: {
    /** 過號暫停、延後 afterCount 位，或返回候診；號碼不變，並核對畫面狀態。 */
    defer: (facilityId: string, appointmentId: string, deferred: boolean, expected_status: import("../../types/clinic.ts").AppointmentStatus, afterCount?: number) =>
      api.post<ApiAppointment>(`${BASE_PATH}/${facilityId}/appointments/${appointmentId}/queue-defer`, { deferred, expected_status, ...(afterCount ? { after_count: afterCount } : {}) }),
    /** 叫號台看板（date 預設今日，Asia/Taipei） */
    list: (facilityId: string, date?: string) =>
      api.get<QueueBoard>(
        `${BASE_PATH}/${facilityId}/queue${date ? `?date=${date}` : ""}`
      ),

    /** 櫃檯報到：confirmed → checked_in（冪等；其他狀態 409） */
    checkIn: (facilityId: string, appointmentId: string) =>
      api.post<ApiAppointment>(
        `${BASE_PATH}/${facilityId}/appointments/${appointmentId}/check-in`
      ),

    /** 叫下一號：現任 in_progress → completed，最小號 checked_in → in_progress；無可叫 409 */
    callNext: (facilityId: string, data: QueueCallNextRequest) =>
      api.post<QueueCallNextResult>(
        `${BASE_PATH}/${facilityId}/queue/call-next`,
        data
      ),
  },

  // ========== 人員服務關聯 ==========

  staffServices: {
    list: (facilityId: string, staffId: string) =>
      api.get<ApiStaffService[]>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/services`
      ),

    add: (facilityId: string, staffId: string, data: ApiStaffServiceCreate) =>
      api.post<ApiStaffService>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/services`,
        data
      ),

    remove: (facilityId: string, staffId: string, serviceId: string) =>
      api.delete<void>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/services/${serviceId}`
      ),
  },

  // ========== 人員休假 ==========

  staffLeaves: {
    list: (
      facilityId: string,
      staffId: string,
      params?: { start_date?: string; end_date?: string }
    ) => {
      const searchParams = new URLSearchParams();
      if (params?.start_date) searchParams.append("start_date", params.start_date);
      if (params?.end_date) searchParams.append("end_date", params.end_date);
      const query = searchParams.toString();
      return api.get<ApiStaffLeave[]>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/leaves${query ? `?${query}` : ""}`
      );
    },

    /** 一次撈整個院所所有人員的休假（取代 per-staff 逐一打的 N+1） */
    listAll: (
      facilityId: string,
      params?: { start_date?: string; end_date?: string }
    ) => {
      const searchParams = new URLSearchParams();
      if (params?.start_date) searchParams.append("start_date", params.start_date);
      if (params?.end_date) searchParams.append("end_date", params.end_date);
      const query = searchParams.toString();
      return api.get<ApiStaffLeave[]>(
        `${BASE_PATH}/${facilityId}/staff-leaves${query ? `?${query}` : ""}`
      );
    },

    create: (facilityId: string, staffId: string, data: ApiStaffLeaveCreate) =>
      api.post<ApiStaffLeave>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/leaves`,
        data
      ),

    update: (
      facilityId: string,
      staffId: string,
      leaveId: string,
      data: ApiStaffLeaveUpdate
    ) =>
      api.patch<ApiStaffLeave>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/leaves/${leaveId}`,
        data
      ),

    delete: (facilityId: string, staffId: string, leaveId: string) =>
      api.delete<void>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/leaves/${leaveId}`
      ),
  },

  // ========== 門診排班 ==========

  schedules: {
    /** 一次撈整個院所所有人員的排班 */
    listAll: (
      facilityId: string,
      params?: { start_date?: string; end_date?: string }
    ) => {
      const searchParams = new URLSearchParams();
      if (params?.start_date) searchParams.append("start_date", params.start_date);
      if (params?.end_date) searchParams.append("end_date", params.end_date);
      const query = searchParams.toString();
      return api.get<ApiSchedule[]>(
        `${BASE_PATH}/${facilityId}/schedules${query ? `?${query}` : ""}`
      );
    },

    create: (facilityId: string, staffId: string, data: ApiScheduleCreate) =>
      api.post<ApiSchedule>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/schedules`,
        data
      ),

    /** 智慧排班：一次建立多筆（後端去重、可略過休假） */
    batchCreate: (facilityId: string, data: ApiScheduleBatchCreate) =>
      api.post<ApiScheduleBatchResult>(
        `${BASE_PATH}/${facilityId}/schedules/batch`,
        data
      ),

    update: (
      facilityId: string,
      staffId: string,
      scheduleId: string,
      data: ApiScheduleUpdate
    ) =>
      api.patch<ApiSchedule>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/schedules/${scheduleId}`,
        data
      ),

    delete: (facilityId: string, staffId: string, scheduleId: string) =>
      api.delete<void>(
        `${BASE_PATH}/${facilityId}/staff/${staffId}/schedules/${scheduleId}`
      ),
  },
};
