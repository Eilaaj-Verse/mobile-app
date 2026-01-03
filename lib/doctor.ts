// userService.ts
import { makeRequest } from '@/utils/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DoctorInfo } from "@/types";
import { cacheStore, computeVersion } from "@/lib/rest-cache";

/** Payload the *screen* passes to signUp */
export interface DoctorSignUpForm {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  gender?: string;
  dateOfBirth?: Date | string;
  image?: string;

  biography?: string;
  education?: string;           // maps to educationalQualifications
  experienceYears?: string | number;
  specialisation?: string;      // UI value, e.g., "General Physician"
  licenseNumber?: string;
  clinicName?: string;
  languages?: string;
  certifications?: string[];
  socialLinks?: string[];
  consultationFee?: number;

  // if you collect document URLs
  licenseUrl?: string;
  degreeUrl?: string;
  nicFrontUrl?: string;
  nicBackUrl?: string;
}

interface DoctorAuth {
  email: string;
  password?: string;
  otp?: string;
  consultationFee?: number;
}

type DoctorUpdatePayload = Partial<DoctorInfo> & {
  email?: string;
  dob?: string | Date;
  consultationFee?: number;
  [key: string]: any;
};

export type DoctorListQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  specialisation?: string;
  minYears?: number;
  maxYears?: number;
};

export type DoctorListResponse<T = any> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};

class DoctorService {
  /** ---- SIGN UP (Doctor Application) ---- */
  async signUp(form: DoctorSignUpForm) {
    try {
      // Build the *application* payload so the backend can create a Doctor on approval
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phoneNumber,

        // Required later by Doctor model
        password: form.password,
        gender: form.gender,
        dob: form.dateOfBirth ?? undefined,

        biography: form.biography,
        educationalQualifications: form.education,
        yearsOfExperience:
          form.experienceYears !== undefined && form.experienceYears !== null
            ? Number(form.experienceYears)
            : undefined,

        // British spelling to match Doctor schema
        specialisation: form.specialisation,
        medicalLicenseNumber: form.licenseNumber,

        clinicName: form.clinicName,
        languages: form.languages,
        certifications: form.certifications,
        socialLinks: form.socialLinks,
        consultationFee: form.consultationFee,
        documents: {
          licenseUrl: form.licenseUrl,
          degreeUrl: form.degreeUrl,
          nicFrontUrl: form.nicFrontUrl,
          nicBackUrl: form.nicBackUrl,
        },
        image: form.image,

        // Back-compat aliases so the controller can map either naming
        specialization: form.specialisation,
        licenseNumber: form.licenseNumber,
      };

      const response: object = await makeRequest({
        url: '/doctor-sign-up', // NOTE: leading slash
        method: 'POST',
        body: payload,
      });

      const { data, token } = response as { data: unknown; token: unknown };
      return { data, token };
    } catch (error: any) {
      // Surface useful error to the caller (your screen)
      throw error;
    }
  }

  /** ---- SIGN IN ---- */
  async signIn(doctor: DoctorAuth) {
    try {
      const response: object = await makeRequest({
        url: '/doctor-sign-in',
        method: 'POST',
        body: doctor,
      });
      const { data, token } = response as { data: unknown; token: unknown };
      return { data, token };
    } catch (error: any) {
      throw error;
    }
  }

  /** ---- VERIFY OTP (unused in new flow but kept if you need later) ---- */
  async verifyOtp(doctor: DoctorAuth) {
    try {
      const response: object = await makeRequest({
        url: '/doctor-verify-otp',
        method: 'POST',
        body: doctor,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      throw error;
    }
  }

  async forgotPassword(doctor: DoctorAuth) {
    try {
      const response: object = await makeRequest({
        url: '/doctor-forgot-password',
        method: 'POST',
        body: doctor,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      throw error;
    }
  }

  async updateProfile(doctor: DoctorUpdatePayload): Promise<DoctorInfo | null> {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: '/doctor-update-profile',
        method: 'POST',
        body: doctor,
        token: token,
      });
      const { data } = response as { data: unknown };
      const payload: any = data;
      const doc = payload?.data ?? payload;
      if (doc?._id) {
        cacheStore.upsertEntity("doctor", String(doc._id), doc, computeVersion(doc));
      }
      return (doc as DoctorInfo) ?? null;
    } catch (error: any) {
      throw error;
    }
  }

  async setAvailability(isAvailable: boolean) {
    const token = await AsyncStorage.getItem('medi-app-token');
    const response: object = await makeRequest({
      url: '/doctor-availability',
      method: 'POST',
      body: { isAvailable },
      token: token,
    });
    const { data } = response as { data: unknown };
    const payload: any = data;
    const doc = payload?.data ?? payload;
    if (doc?._id) {
      cacheStore.upsertEntity("doctor", String(doc._id), doc, computeVersion(doc));
    }
    return data;
  }

  async getProfile(email: string): Promise<DoctorInfo | null> {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: `/doctor-profile?email=${email}`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return (data as DoctorInfo) ?? null;
    } catch (error: any) {
      return null;
    }
  }

  async getProfilebyId(id: string) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: `/get-doctor?id=${id}`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async getPopularDoctor() {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: `/get-popular-doctors`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async getAllDoctors() {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      // Backwards-compatible default query.
      const response: object = await makeRequest({
        url: '/approved-doctors',
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async getAllDoctorsPaged(query: DoctorListQuery = {}) {
    const token = await AsyncStorage.getItem('medi-app-token');

    const params: string[] = [];
    const add = (key: string, value: any) => {
      if (value === undefined || value === null) return;
      const v = String(value).trim();
      if (!v) return;
      params.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`);
    };

    add('page', query.page);
    add('limit', query.limit);
    add('search', query.search);
    add('category', query.category);
    add('specialisation', query.specialisation);
    add('minYears', query.minYears);
    add('maxYears', query.maxYears);

    const url = params.length ? `/approved-doctors?${params.join('&')}` : '/approved-doctors';
    const response: object = await makeRequest({
      url,
      method: 'GET',
      token,
    });

    const { data } = response as { data: unknown };
    return data as DoctorListResponse;
  }

  async getAppointment(id: string, state: string) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: `/get-doctor-appointments?id=${id}&state=${state}`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async getNotifications(id: string, role: string) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: `/get-notifications?id=${id}&role=${role}`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      const payload: any = data;
      const list = payload?.data ?? payload;
      if (Array.isArray(list)) {
        for (const n of list) {
          if (n?._id) cacheStore.upsertEntity("notification", String(n._id), n, computeVersion(n));
        }
      }
      return data;
    } catch (error: any) {}
  }

  async markAsRead(id: string, role: string) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response: object = await makeRequest({
        url: `/mark-as-read?id=${id}&role=${role}`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async createAvailibility(availibility: any) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response = await makeRequest({
        url: '/create-availibility',
        method: 'POST',
        body: availibility,
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async getAvailibility(doctorId: string, daysAhead: number | string = 30) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response = await makeRequest({
        url: `/get-availibility?doctorId=${doctorId}&daysAhead=${encodeURIComponent(String(daysAhead))}`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {}
  }

  async getAvailibilitiesByDoctorId(doctorId: string) {
    return await this.getAvailibility(doctorId, 30);
  }

  async deleteAvailability(id: string) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response = await makeRequest({
        url: `/delete-availibility/${id}`,
        method: 'DELETE',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      throw error;
    }
  }

  async getAvailabilitySettings() {
    const token = await AsyncStorage.getItem('medi-app-token');
    const response = await makeRequest({
      url: `/doctor-availability-settings`,
      method: 'GET',
      token,
    });
    const { data } = response as { data: unknown };
    return data;
  }

  async saveAvailabilitySettings(payload: any) {
    const token = await AsyncStorage.getItem('medi-app-token');
    const response = await makeRequest({
      url: `/doctor-availability-settings`,
      method: 'POST',
      body: payload,
      token,
    });
    const { data } = response as { data: unknown };
    return data;
  }

  async setAvailabilityOverride(payload: any) {
    const token = await AsyncStorage.getItem('medi-app-token');
    const response = await makeRequest({
      url: `/doctor-availability-overrides`,
      method: 'POST',
      body: payload,
      token,
    });
    const { data } = response as { data: unknown };
    return data;
  }

  async deleteAvailabilityOverride(dayStartUtc: string, dayEndUtc: string) {
    const token = await AsyncStorage.getItem('medi-app-token');
    const response = await makeRequest({
      url: `/doctor-availability-overrides?dayStartUtc=${encodeURIComponent(dayStartUtc)}&dayEndUtc=${encodeURIComponent(dayEndUtc)}`,
      method: 'DELETE',
      token,
    });
    const { data } = response as { data: unknown };
    return data;
  }

  async getAvailabilityDays(daysAhead: number = 60) {
    const token = await AsyncStorage.getItem('medi-app-token');
    const response = await makeRequest({
      url: `/doctor-availability-days?daysAhead=${encodeURIComponent(String(daysAhead))}`,
      method: 'GET',
      token,
    });
    const { data } = response as { data: unknown };
    return data;
  }

  async createPrescription(prescription: any) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response = await makeRequest({
        url: `/prescription`,
        method: 'POST',
        body: prescription,
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      return error?.response?.status || error?.status;
    }
  }

  async getPrescription(opts?: { appointmentId?: string } | string) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const appointmentId =
        typeof opts === "string" ? opts : (opts as any)?.appointmentId;
      const response = await makeRequest({
        url: appointmentId
          ? `/prescription?appointmentId=${encodeURIComponent(String(appointmentId))}`
          : `/prescription`,
        method: 'GET',
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      return error?.response?.status || error?.status;
    }
  }

  async pushToken(payload: any) {
    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      const response = await makeRequest({
        url: `/push-token`,
        method: 'POST',
        body: payload,
        token: token,
      });
      const { data } = response as { data: unknown };
      return data;
    } catch (error: any) {
      return error.status;
    }
  }
}

export default new DoctorService();
