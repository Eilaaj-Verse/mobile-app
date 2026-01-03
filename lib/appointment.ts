// userService.ts
import { makeRequest } from "@/utils/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import { cacheStore, computeVersion } from "@/lib/rest-cache";

interface Appointment {
  user?: string;
  doctor?: string;
  availibilityId?: string;
  appointmentDate?: string;
  state?: string;
}

type UserAppointmentsCacheEntry = {
  inFlight?: Promise<any>;
  fetchedAt?: number;
  data?: any;
};

const userAppointmentsCache = new Map<string, UserAppointmentsCacheEntry>();

class AppointmentService {
  /**
   * Creates a new appointment.
   * @param {Object} data - The appointment data.
   * @returns {Promise<any>} The created appointment object or an error message.
   */
  async createAppointment(body: Appointment) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "create-appointment",
        method: "POST",
        body,
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
        const userId = appt?.user?._id || appt?.user;
        const doctorId = appt?.doctor?._id || appt?.doctor;
        if (userId) cacheStore.addIdToQuery(`appointments:list:user:${String(userId)}`, "appointment", String(appt._id));
        if (doctorId) cacheStore.addIdToQuery(`appointments:list:doctor:${String(doctorId)}`, "appointment", String(appt._id));
      }
      return payload;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to book appointment. Please try again.";
      Toast.show({
        type: "error",
        text1: "Appointment",
        text2: message,
      });
      return { message };
    }
  }

  async createPayment(body: any) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "create-payment",
        method: "POST",
        body,
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
        const userId = appt?.user?._id || appt?.user;
        const doctorId = appt?.doctor?._id || appt?.doctor;
        if (userId) cacheStore.addIdToQuery(`appointments:list:user:${String(userId)}`, "appointment", String(appt._id));
        if (doctorId) cacheStore.addIdToQuery(`appointments:list:doctor:${String(doctorId)}`, "appointment", String(appt._id));
      }
      return payload;
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Payment",
        text2: "Try Again!",
      });
      // this.handleError(error);
    }
  }

  async checkAvailability(id: number | string) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: `check-availibility?availibilityId=${id}`,
        method: "GET",
        token,
      });

      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      // this.handleError(error);
    }
  }

  async holdAvailability(body: { availibilityId: string; holdMs?: number }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "hold-availibility",
        method: "POST",
        body,
        token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to hold slot. Please try again.";
      return { message };
    }
  }

  async releaseHold(availibilityId: string) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: `hold-availibility?availibilityId=${encodeURIComponent(String(availibilityId))}`,
        method: "DELETE",
        token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || "Unable to release hold.";
      return { message };
    }
  }

  async cancelAppointment(body: {
    zoomId: string;
    appointmentId: string;
    id: string;
    role: string;
  }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: `cancel-appointment?zoomId=${body.zoomId}&appointmentId=${body.appointmentId}&id=${body.id}&role=${body.role}`,
        method: "GET",
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
      }
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to cancel appointment. Please try again.";
      return { message };
    }
  }

  async getUserAppointments(body: any) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const state = body?.state ? String(body.state) : "";
      const stateParam = state ? `&state=${encodeURIComponent(state)}` : "";
      const force = Boolean(body?.force);
      const staleTimeMs = Math.max(0, Math.floor(body?.staleTimeMs ?? 60_000));
      const now = Date.now();

      if (body.user) {
        const userId = encodeURIComponent(String(body.user));
        const url = `get-user-appointments?userId=${userId}${stateParam}`;
        const cacheKey = `user:${userId}:state:${state || "-"}`;
        const entry = userAppointmentsCache.get(cacheKey);
        if (!force) {
          if (entry?.inFlight) return await entry.inFlight;
          if (entry?.fetchedAt && now - entry.fetchedAt < staleTimeMs) return entry.data;
        }

        const req = (async () => {
          const response: object = await makeRequest({
            url,
            method: "GET",
            token,
          });
          const { data } = response as { data: unknown };
          return data;
        })();

        userAppointmentsCache.set(cacheKey, { ...entry, inFlight: req });
        try {
          const data = await req;
          userAppointmentsCache.set(cacheKey, { fetchedAt: Date.now(), data });
          return data;
        } finally {
          const latest = userAppointmentsCache.get(cacheKey);
          if (latest?.inFlight) userAppointmentsCache.set(cacheKey, { ...latest, inFlight: undefined });
        }
      }
      if (body.doctor) {
        const doctorId = encodeURIComponent(String(body.doctor));
        const url = `get-user-appointments?doctorId=${doctorId}${stateParam}`;
        const cacheKey = `doctor:${doctorId}:state:${state || "-"}`;
        const entry = userAppointmentsCache.get(cacheKey);
        if (!force) {
          if (entry?.inFlight) return await entry.inFlight;
          if (entry?.fetchedAt && now - entry.fetchedAt < staleTimeMs) return entry.data;
        }

        const req = (async () => {
          const response: object = await makeRequest({
            url,
            method: "GET",
            token,
          });
          const { data } = response as { data: unknown };
          return data;
        })();

        userAppointmentsCache.set(cacheKey, { ...entry, inFlight: req });
        try {
          const data = await req;
          userAppointmentsCache.set(cacheKey, { fetchedAt: Date.now(), data });
          return data;
        } finally {
          const latest = userAppointmentsCache.get(cacheKey);
          if (latest?.inFlight) userAppointmentsCache.set(cacheKey, { ...latest, inFlight: undefined });
        }
      }
      return [];
    } catch (error: any) {
      // Bubble up to callers so screens can exit loading state and show an error.
      throw error;
    }
  }

  async getAppointments(body: { user: string, role: string }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: any = await makeRequest({
        url: `get-appointment?id=${body.user}&role=${body.role}`,
        method: "GET",
        token: token
      });

      const container: any = response?.data ?? response;
      const appt = container?.data ?? container;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
      }
      if (container?.zoom) {
        cacheStore.upsertEntity(
          "zoom",
          String(body.user),
          container.zoom,
          computeVersion(container.zoom)
        );
      }
      return container;
    } catch (error: any) {
      // Bubble up so screens can show an error state.
      throw error;
    }
  }

  async completeAppointment(body: { appointmentId: string }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "complete-appointment",
        method: "POST",
        body,
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
      }
      return data;
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Appointment",
        text2: "Try Again!",
      });
    }
  }

  async createAppointmentMedicalRecord(body: { appointmentId: string; fileUrl: string }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "appointment-medical-record",
        method: "POST",
        body,
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
      }
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to add medical record. Please try again.";
      Toast.show({ type: "error", text1: "Medical Record", text2: message });
      return { message };
    }
  }

  async updateAppointmentMedicalRecord(body: { appointmentId: string; fileUrl: string }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "appointment-medical-record",
        method: "PUT",
        body,
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
      }
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to update medical record. Please try again.";
      Toast.show({ type: "error", text1: "Medical Record", text2: message });
      return { message };
    }
  }

  async deleteAppointmentMedicalRecord(body: { appointmentId: string }) {
    try {
      const token = await AsyncStorage.getItem("medi-app-token");
      const response: object = await makeRequest({
        url: "appointment-medical-record",
        method: "DELETE",
        body,
        token,
      });

      const { data } = response as { data: unknown };
      const payload: any = data;
      const appt = payload?.data ?? payload;
      if (appt?._id) {
        cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
      }
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to delete medical record. Please try again.";
      Toast.show({ type: "error", text1: "Medical Record", text2: message });
      return { message };
    }
  }
}

export default new AppointmentService();
