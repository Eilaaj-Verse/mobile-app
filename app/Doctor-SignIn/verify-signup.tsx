import {
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Alert,
  Button,
  Linking,
  ActivityIndicator
} from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import UserService from '../../lib/user';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import { useGlobalContext } from "@/context/GlobalProvider";
import * as Clipboard from 'expo-clipboard';



const VerificationCode = ({ navigation }: { navigation: any }) => {
  const [isLoading, setIsLoading] = useState(false);
  const showSkeleton = useScreenSkeleton();
  const [showPopup, setShowPopup] = useState(false);
  const [txHashState, setTxHash] = useState<string | null>(null);
  const { email, role } = useLocalSearchParams<{ email: string, role: string }>();
  const navigate = useNavigation();
  const { signInAsUser, signInAsDoctor } = useGlobalContext();

  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<TextInput[]>([]);

  useEffect(() => {
    navigate.setOptions({ headerShown: false });
  }, [navigate]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  // ✅ Handles both typing and full OTP paste
  const handleCodeChange = (text: string, index: number) => {
    const cleanText = text.replace(/[^0-9]/g, ''); // Allow only numbers

    if (cleanText.length === 6) {
      // ✅ Full OTP pasted: distribute across all inputs
      const newCode = cleanText.split('');
      setCode(newCode);

      // Update inputs visually
      newCode.forEach((digit, idx) => {
        if (inputRefs.current[idx]) {
          inputRefs.current[idx]?.setNativeProps({ text: digit });
        }
      });

      inputRefs.current[5]?.focus(); // Move focus to last input
      return;
    }

    if (cleanText.length > 1) return; // Prevent multiple characters in one box

    // ✅ Single character input
    const newCode = [...code];
    newCode[index] = cleanText;
    setCode(newCode);

    if (cleanText && index < 5) {
      inputRefs.current[index + 1]?.focus(); // Move to next input
    } else if (!cleanText && index > 0) {
      inputRefs.current[index - 1]?.focus(); // Move back on delete
    }
  };

  // ✅ Backspace handler (Removes previous digit)
  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      const newCode = [...code];
      newCode[index - 1] = '';
      setCode(newCode);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const copyToClipboard = async (text: string): Promise<void> => {
    try {
      await Clipboard.setStringAsync(text);
      Toast.show({
        type: 'success',
        text1: 'Copied',
        text2: 'Transaction hash copied to clipboard.',
      });
    } catch (error) {
      console.error('Clipboard error:', error);
      Alert.alert('Error', 'Failed to copy to clipboard');
    }
  };
  // const [txHash, setTxHash] = useState<string | null>(null);

  const handleVerify = async () => {
    try {
      setIsLoading(true);
      setShowPopup(false);
      setTxHash(null);
      const fullCode = code.join('');
      const response: any = await UserService.verifyOtp({ email, otpCode: fullCode, role });
      console.log("response", response)
      // Check the response status on the inner `res` property
      if (response?.res?.status === 200) {
        Toast.show({
          type: 'success',
          text1: 'OTP Code',
          text2: response.message,
        });

        const token = String(response?.token || "");
        if (role === "doctor") {
          await signInAsDoctor({ doctor: response?.res?.user as any, token });
        } else {
          await signInAsUser({ user: response?.res?.user as any, token });
        }

        const txHash = response?.txHash || null;
        if (txHash) {
          setTxHash(txHash);
          setShowPopup(true);
        } else {
          Toast.show({
            type: 'error',
            text1: 'Transaction failed',
            text2: 'We could not confirm the reward transaction. Please try again.',
          });
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'OTP Code',
          text2: response?.res?.message,
        });
      }
    } catch (error) {
      console.log('Error verifying code:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Error verifying code!',
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
      <SafeAreaView className="flex-1 bg-[#020617]">
        <StatusBar barStyle="light-content" />

        <View className="px-4 py-2">
          <TouchableOpacity onPress={() => navigate.goBack()} className="w-10 h-10 justify-center items-center">
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View className="flex-1 px-6">
          {/* Top Content */}
          <View className="items-center mt-8">
            <Image source={require("../../assets/images/verification.png")} className="w-32 h-32 mb-6" />

            <Text className="text-white text-2xl font-semibold mb-3">Verification Code</Text>
            <Text style={{ fontSize: 16, textAlign: 'center', color: 'gray', marginTop: 2, fontWeight: 'bold' }}>
              Please Check Your Email/Spam
            </Text>

            <View className="flex-row justify-between gap-4 mt-5">
              {code.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el as TextInput)}
                  style={{
                    width: 42,
                    height: 42,
                    textAlign: 'center',
                    fontSize: 24,
                    color: 'white',
                    backgroundColor: digit ? '#1e293b' : '#1e293b50',
                    borderRadius: 8,
                  }}
                  value={digit}
                  onChangeText={(text) => handleCodeChange(text, index)}
                  maxLength={6} // Allow full OTP paste
                  keyboardType="number-pad"
                  onKeyPress={(e) => handleKeyPress(e, index)}
                />
              ))}
            </View>
          </View>

          {/* Bottom Buttons */}
          <View className="mt-auto mb-6">
            <TouchableOpacity className="items-center mb-6" onPress={() => console.log('Resend code')}>
              <Text className="text-[#2DD4BF] text-base">Resend Code</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`w-full rounded-lg items-center ${code.includes('') ? 'bg-[#2DD4BF]/50' : 'bg-[#2DD4BF]'} py-4`}
              disabled={code.includes('') || isLoading}
              onPress={handleVerify}
            >
              <Text className="text-[#0f172a] font-semibold text-base">Verify</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {isLoading && (
        <Modal transparent animationType="fade">
          <View className="flex-1 w-full h-full bg-black/80 justify-center items-center px-6">
            <View className="w-full max-w-sm rounded-2xl border border-[#23324a] bg-[#0b1324] px-6 py-6 items-center">
              <ActivityIndicator size="large" color="#2DD4BF" />
              <Text className="text-white text-lg font-semibold mt-4 text-center">
                Processing transaction
              </Text>
              <Text className="text-slate-300 text-sm mt-1 text-center">
                Please wait while we confirm your reward.
              </Text>
            </View>
          </View>
        </Modal>
      )}

      {/* ✅ Success Popup */}
      {showPopup && (
        <Modal transparent animationType="fade">
          <View className="flex-1 w-full h-full bg-black/80 justify-center items-center px-5">
            <View className="w-full max-w-md rounded-3xl border border-[#23324a] bg-[#0b1324] px-6 pt-10 pb-6 items-center shadow-lg">
              <TouchableOpacity
                onPress={() => setShowPopup(false)}
                className="absolute right-4 top-4 h-9 w-9 items-center justify-center rounded-full bg-[#1f2a44] border border-[#2b3b59]"
              >
                <Text className="text-white text-lg">✕</Text>
              </TouchableOpacity>

              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-[#153a3a] border border-[#1f6f6a] mb-3">
                <Text className="text-2xl">🎉</Text>
              </View>
              <Text className="text-white text-3xl font-extrabold tracking-wide mb-1 text-center">
                Congratulations
              </Text>
              <Text className="text-slate-200 text-base text-center mb-6">
                You received <Text className="text-[#2DD4BF] font-bold">500 EV Points</Text> in your wallet.
              </Text>

              {txHashState && (
                <View className="w-full">
                  <Text className="text-slate-300 text-xs uppercase tracking-widest mb-2">
                    Vanar Transaction Hash
                  </Text>
                  <View className="rounded-2xl border border-[#21324d] bg-[#0d1a2f] px-4 py-3">
                    <Text selectable className="text-slate-200 text-xs">
                      {txHashState}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      if (txHashState) {
                        copyToClipboard(txHashState);
                      }
                    }}
                    className="mt-4 w-full items-center rounded-full bg-[#2DD4BF] py-3"
                  >
                    <Text className="text-[#0b1324] font-bold text-base">Copy</Text>
                  </TouchableOpacity>
                </View>
              )}

              {txHashState && (
                <TouchableOpacity
                  onPress={() => {
                    if (txHashState) {
                      Linking.openURL(`https://explorer.vanarchain.com/tx/${txHashState}`);
                    }
                  }}
                  className="mt-3 w-full items-center rounded-full border border-[#3b5bdc] bg-[#1e2c66] py-3"
                >
                  <Text className="text-white font-bold text-base">View on Explorer</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={() => {
                  setShowPopup(false);
                  router.replace('/(drawer)/(tabs)');
                }}
                className="mt-4 w-full items-center rounded-full bg-white py-3"
              >
                <Text className="text-[#0b1324] font-bold text-base">Go to Home Screen</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}




    </KeyboardAvoidingView>
  );
};

export default VerificationCode;
