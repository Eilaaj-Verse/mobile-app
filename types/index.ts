
export interface User {
    _id: string;
    email?: string;
    userName?: string;
    phone?: string;
    image?: string;
    gender?: string;
    dob?: string;
    [key: string]: any;
}

export interface DoctorInfo {
    _id: string;
    fullName?: string;
    userName?: string;
    email?: string;
    specialisation?: string;
    image?: string;
    yearsOfExperience?: number;
    rating?: number;
    averageRating?: number;
    totalRatings?: number;
    consultationFee?: string | number;
    [key: string]: any;
}

export interface DoctorSignUpData {
    fullName?: string;
    email?: string;
    phoneNumber?: string;
    password?: string;
    [key: string]: any;
}

export interface AppointmentData {
    _id?: string;
    date?: string;
    time?: string;
    doctor?: DoctorInfo;
    user?: User;
    status?: string;
    [key: string]: any;
}

export interface IDashboardDetails {
    data: any[]; // Or AppointmentData[] if structure matches
    count?: {
        upcoming: number;
        completed: number;
    };
    [key: string]: any;
}
