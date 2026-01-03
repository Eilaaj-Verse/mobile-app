import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";

// Define types for context values
import { User, DoctorInfo, DoctorSignUpData, AppointmentData } from "@/types";

type AuthRole = "user" | "doctor";
const AUTH_ROLE_KEY = "medi-app-auth-role";

// Define types for context values
interface GlobalContextType {
  isLogged: boolean;
  setIsLogged: React.Dispatch<React.SetStateAction<boolean>>;
  authRole: AuthRole | null;
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  doctorSignupData: DoctorSignUpData | null;
  setDoctorSignupData: React.Dispatch<React.SetStateAction<DoctorSignUpData | null>>;
  appointmentData: AppointmentData | null;
  setAppointmentData: React.Dispatch<React.SetStateAction<AppointmentData | null>>;
  loading: boolean;
  setDoctorInfo: React.Dispatch<React.SetStateAction<DoctorInfo | null>>;
  doctorInfo: DoctorInfo | null;
  status: any;
  setStatus: React.Dispatch<React.SetStateAction<any>>;
  signInAsUser: (params: { user: User; token: string }) => Promise<void>;
  signInAsDoctor: (params: { doctor: DoctorInfo; token: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// Initialize the context with a default value
const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const useGlobalContext = (): GlobalContextType => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};

// Define props type for the provider
interface GlobalProviderProps {
  children: ReactNode;
}

const GlobalProvider: React.FC<GlobalProviderProps> = ({ children }) => {
  const [isLogged, setIsLogged] = useState<boolean>(false);
  const [authRole, setAuthRole] = useState<AuthRole | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [doctorInfo, setDoctorInfo] = useState<DoctorInfo | null>(null);

  const [doctorSignupData, setDoctorSignupData] = useState<DoctorSignUpData | null>(null);
  const [appointmentData, setAppointmentData] = useState<AppointmentData | null>(null);
  const [status, setStatus] = useState('offline');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const [token, storedRole, storedUser, storedDoctor] = await Promise.all([
          AsyncStorage.getItem("medi-app-token"),
          AsyncStorage.getItem(AUTH_ROLE_KEY),
          AsyncStorage.getItem("userInfo"),
          AsyncStorage.getItem("doctorInfo"),
        ]);

        const parsedRole =
          storedRole === "user" || storedRole === "doctor"
            ? (storedRole as AuthRole)
            : null;

        // If there's no token, treat it as fully signed out (clears stale profiles).
        if (!token) {
          setIsLogged(false);
          setAuthRole(null);
          setUser(null);
          setDoctorInfo(null);
          return;
        }

        setIsLogged(true);

        // Enforce single-role session to prevent ambiguous state.
        const parsedUser = storedUser ? (JSON.parse(storedUser) as User) : null;
        const parsedDoctor = storedDoctor ? (JSON.parse(storedDoctor) as DoctorInfo) : null;

        // Resolve role deterministically (prevents "logged in but profile is null").
        // If both profiles exist and role is missing, prefer doctor to avoid mixing states.
        const resolvedRole: AuthRole | null =
          parsedRole || (parsedDoctor ? "doctor" : parsedUser ? "user" : null);

        setAuthRole(resolvedRole);
        if (resolvedRole && !parsedRole) {
          await AsyncStorage.setItem(AUTH_ROLE_KEY, resolvedRole);
        }

        if (resolvedRole === "doctor") {
          setDoctorInfo(parsedDoctor);
          setUser(null);
          if (storedUser) await AsyncStorage.removeItem("userInfo");
        } else if (resolvedRole === "user") {
          setUser(parsedUser);
          setDoctorInfo(null);
          if (storedDoctor) await AsyncStorage.removeItem("doctorInfo");
        } else {
          // Ambiguous (both present) or missing profiles: keep signed-in token but clear profiles.
          setUser(null);
          setDoctorInfo(null);
        }
      } catch (e) {
        console.error("GlobalProvider loadUser error:", e);
      } finally {
        setLoading(false);
      }
    };
    loadSession();
  }, []);

  const signInAsUser = useCallback(async (params: { user: User; token: string }) => {
    const token = String(params?.token || "").trim();
    if (!token) throw new Error("Missing auth token");

    await AsyncStorage.multiSet([
      ["medi-app-token", token],
      [AUTH_ROLE_KEY, "user"],
      ["userInfo", JSON.stringify(params.user)],
    ]);
    await AsyncStorage.removeItem("doctorInfo");

    setAuthRole("user");
    setUser(params.user);
    setDoctorInfo(null);
    setIsLogged(true);
    setAppointmentData(null);
    setDoctorSignupData(null);
  }, []);

  const signInAsDoctor = useCallback(async (params: { doctor: DoctorInfo; token: string }) => {
    const token = String(params?.token || "").trim();
    if (!token) throw new Error("Missing auth token");

    await AsyncStorage.multiSet([
      ["medi-app-token", token],
      [AUTH_ROLE_KEY, "doctor"],
      ["doctorInfo", JSON.stringify(params.doctor)],
    ]);
    await AsyncStorage.removeItem("userInfo");

    setAuthRole("doctor");
    setDoctorInfo(params.doctor);
    setUser(null);
    setIsLogged(true);
    setAppointmentData(null);
    setDoctorSignupData(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const [storedUser, storedDoctor] = await Promise.all([
        AsyncStorage.getItem("userInfo"),
        AsyncStorage.getItem("doctorInfo"),
      ]);

      if (authRole === "user" && storedUser) {
        setUser(JSON.parse(storedUser) as User);
      } else if (authRole === "doctor" && storedDoctor) {
        setDoctorInfo(JSON.parse(storedDoctor) as DoctorInfo);
      }
    } catch (error) {
      console.error("Error refreshing user:", error);
    }
  }, [authRole]);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove([
      "userInfo",
      "doctorInfo",
      "medi-app-token",
      AUTH_ROLE_KEY,
    ]);

    setIsLogged(false);
    setAuthRole(null);
    setUser(null);
    setDoctorInfo(null);
    setAppointmentData(null);
    setDoctorSignupData(null);
  }, []);



  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      if (state.isConnected === false) {
        setStatus("offline");
      } else if (state.isConnected) {
        setStatus("online");
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <GlobalContext.Provider
      value={{
        isLogged,
        setIsLogged,
        authRole,
        user,
        setUser,
        setDoctorSignupData,
        doctorSignupData,
        setAppointmentData,
        setDoctorInfo,
        doctorInfo,
        appointmentData,
        loading,
        status,
        setStatus,
        signInAsUser,
        signInAsDoctor,
        logout,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );

};

export default GlobalProvider;
