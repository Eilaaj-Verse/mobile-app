import { makeRequest } from '@/utils/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Report {
    _id?: string;
    user?: string;
    files?: any[]
    // Add other necessary fields as per IUser interface
}

class MedicalReportService {

    async create(user: Report) {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            if (!token) {
                throw new Error("Session expired. Please sign in again.");
            }
            const response: object = await makeRequest({
                url: 'create-mr',
                method: "POST",
                body: user,
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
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

    async getUserReports(user: Report) {
        try {
            const response: object = await makeRequest({
                url: 'user-mr',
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


}

export default new MedicalReportService();
