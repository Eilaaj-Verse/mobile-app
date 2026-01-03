// userService.ts
import { makeRequest } from '@/utils/axios';
import AsyncStorage from "@react-native-async-storage/async-storage";

export type CreateFeedbackBody = {
    feedback: string;
};

class FeedbackService {

    async createFeedback(body: CreateFeedbackBody) {
        const token = await AsyncStorage.getItem("medi-app-token");
        const response: object = await makeRequest({
            url: 'create-feedback',
            method: "POST",
            body: body,
            token,
        });

        // Destructuring response.data, asserting that it has a 'data' property
        const { data } = response as { data: unknown };  // Assert response has a 'data' property
        return data;
    }



}

export default new FeedbackService();
