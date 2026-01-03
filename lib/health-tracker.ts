import { makeRequest } from '@/utils/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


class HealthTrackerService {

    async createWeight(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'create-weight',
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

    async getWeight() {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'get-weight',
                method: "GET",
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }


    //

    async createHaemoglobin(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'create-haemoglobin',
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

    async getHemoglobin() {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'get-haemoglobin',
                method: "GET",
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }

    //

    async createBloodOxygen(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'create-blood-oxygen',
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

    async getBloodOxygen() {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'get-blood-oxygen',
                method: "GET",
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }

    //
    async createBodyTemperature(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'create-body-temperature',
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

    async getBodyTemperature() {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'get-body-temperature',
                method: "GET",
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }

    //

    async createSugarLevel(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'create-sugar-level',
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

    async getSugarLevel() {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'get-sugar-level',
                method: "GET",
                token: token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }

    //

    async createBloodPressure(user: any) {
        try {
            const response: object = await makeRequest({
                url: 'create-blood-pressure',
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

    async getBloodPressure() {
        try {
            const token = await AsyncStorage.getItem("medi-app-token");
            const response: object = await makeRequest({
                url: 'get-blood-pressure',
                method: "GET",
                token:token
            });

            // Destructuring response.data, asserting that it has a 'data' property
            const { data } = response as { data: unknown };  // Assert response has a 'data' property
            return data;
        } catch (error: any) {
            // this.handleError(error);
        }
    }

}

export default new HealthTrackerService();
