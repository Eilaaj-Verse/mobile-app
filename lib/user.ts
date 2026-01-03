// userService.ts
import { makeRequest } from '@/utils/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Dispatch, SetStateAction } from "react";
import type { User } from "@/types";

interface AuthUser {
    email?: string;
    password?: string;
    otp?: string;
    userName?: string;
    phone?: string
    gender?: string
    dob?: string
    bloodGroup?: string

    // Add other necessary fields as per IUser interface
}

class UserService {
    private unwrapApiPayload<T = any>(response: any): T | null {
        const first = response?.data ?? response;
        const second = first?.data ?? first;
        return (second as T) ?? null;
    }

    async signUp(user: AuthUser) {
        try {
            const response: object = await makeRequest({
                url: 'user-sign-up',
                method: "POST",
                body: user
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data, token } = response as { data: unknown, token: unknown };  // Assert response has a 'data' property
            return { data, token };
        } catch (error: any) {
            if (error.response && error.response.status === 400) {
                const errorMessage = error.response.data?.message || "An error occurred";
                if (errorMessage.includes("email already registered")) {
                    throw new Error("This email is already registered. Please use a different email.");
                }
            }
            throw new Error("Signup failed. Please try again later.");

        }
    }

    async signIn(user: AuthUser) {
        try {
            const response: object = await makeRequest({
                url: 'user-sign-in',
                method: "POST",
                body: user
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data, token } = response as { data: unknown, token: unknown };  // Assert response has a 'data' property
            return { data, token };
        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async verifyOtp(user: object) {
        try {

            const response: object = await makeRequest({
                url: 'user-verify-otp',
                method: "POST",
                body: user
            });
            // Destructuring response.data, asserting that it has a 'data' property
            const data = response;
            return data;

        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async forgotPassword(user: Pick<AuthUser, "email">) {
        try {

            const response: object = await makeRequest({
                url: 'user-forgot-password',
                method: "POST",
                body: user
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async updateProfile(user: Partial<User>): Promise<User | null> {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            if (!token) {
                throw new Error("Session expired. Please sign in again.");
            }
            const response: object = await makeRequest({
                url: 'user-update-profile',
                method: "POST",
                body: user,
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return (data as User) ?? null;

        } catch (error: any) {
            if (error?.userMessage) {
                throw new Error(error.userMessage);
            }
            if (error?.status === 401) {
                throw new Error("Session expired. Please sign in again.");
            }
            throw error;
        }
    }

    async addReview(user: any) {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'review',
                method: "POST",
                body: user,
                token: token
            });

            return this.unwrapApiPayload(response);

        } catch (error: any) {
            return error?.response?.status ?? null;
        }
    }

    async updateReview(payload: any) {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'review',
                method: "PUT",
                body: payload,
                token: token
            });

            return this.unwrapApiPayload(response);
        } catch (error: any) {
            return error?.response?.status ?? null;
        }
    }

    async getMyReview(appointmentId: any) {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: `review/my?appointmentId=${encodeURIComponent(String(appointmentId ?? ""))}`,
                method: "GET",
                token: token
            });

            return this.unwrapApiPayload(response);
        } catch (error: any) {
            const status = error?.response?.status;
            if (status === 404) return null;
            return status ?? null;
        }
    }

    async getReviews(id: any, page: any, limit: any) {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: `review?id=${id}&page=${page}&limit=${limit}`,
                method: "GET",
                token: token
            });

            return this.unwrapApiPayload(response);

        } catch (error: any) {
            return error?.response?.status ?? null;
        }
    }

    async requestOtp(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'reset-code',
                method: "POST",
                body: user,
            });

            const data = response
            return data;

        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async resetPassword(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'reset-password',
                method: "POST",
                body: user,
            });

            const data = response
            return data;

        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async generateCheckSum(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'get-checksum',
                method: "POST",
                body: user,
            });

            const data = await response
            return data;

        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async verifyCode(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'verify-code',
                method: "POST",
                body: user,
            });

            const data = response
            return data;

        } catch (error: any) {
            // this.handleError(error);
        }
    }

    async updateUserProfileStateInApp(user: User, setUser: Dispatch<SetStateAction<User | null>>) {
        try {
            await AsyncStorage.setItem("userInfo", JSON.stringify(user));
            setUser(user)

        } catch (error: any) {
        }
    }

}

export default new UserService();
