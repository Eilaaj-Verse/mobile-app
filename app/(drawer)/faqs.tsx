import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ListRenderItemInfo,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "react-native-vector-icons/Feather";
import { Ionicons } from "@expo/vector-icons";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";

// Define the structure of an FAQ item
interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const FAQScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedItem, setExpandedItem] = useState<number | null>(null);
  const showSkeleton = useScreenSkeleton();
  const router = useRouter();

  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  const faqData: FAQItem[] = [
    {
      id: 1,
      question:
        "What is EilaajVerse?",
      answer:
        "EilaajVerse is an advanced digital healthcare ecosystem that integrates Blockchain, AI, IoT, 5G, and the Metaverse to provide secure, efficient, and innovative healthcare solutions.",
    },
    {
      id: 2,
      question:
        "How does EilaajVerse use Blockchain?",
      answer:
        'Blockchain ensures tamper-proof, secure, and decentralized patient records, preventing fraud and unauthorized access while enabling seamless interoperability between healthcare providers.',
    },
    {
      id: 3,
      question:
        "What role does AI play in EilaajVerse?",
      answer:
        "AI is used for predictive analytics, personalized treatment plans, medical imaging analysis, and chatbot-driven consultations, improving efficiency and accuracy in healthcare services.",
    },
    {
      id: 4,
      question: "Can I access healthcare services remotely?",
      answer: `Yes! With IoT-powered remote patient monitoring and AI-driven telemedicine, you can receive real-time medical care from anywhere in the world.`,
    },
    {
      id: 5,
      question: "How does EilaajVerse ensure data privacy and security?",
      answer: `By using Blockchain encryption, decentralized storage, and strict compliance with healthcare regulations (HIPAA, GDPR, etc.), we guarantee the highest level of security for patient data.`,
    },
    {
      id: 6,
      question: "What are Digital Identities in EilaajVerse?",
      answer: `Each patient receives a unique blockchain-based digital identity that securely stores all their healthcare records, allowing seamless and secure access across multiple healthcare providers.`,
    },
    {
      id: 7,
      question: "How does the Metaverse improve healthcare services?",
      answer: `The Metaverse enables virtual consultations, immersive medical training, remote surgeries, and therapy sessions, enhancing the accessibility and effectiveness of healthcare services.`,
    },
    {
      id: 8,
      question: "Is EilaajVerse available globally?",
      answer: `Yes! EilaajVerse is a borderless healthcare platform designed to serve patients, doctors, and healthcare institutions worldwide.`,
    },
    {
      id: 9,
      question: "How can I join EilaajVerse as a patient or doctor?",
      answer: `ou can sign up through our official platform, where you can create your digital identity and access secure, AI-powered, and blockchain-enabled healthcare services.`,
    },
  ];

  const toggleExpand = (id: number) => {
    setExpandedItem(expandedItem === id ? null : id);
  };

  const renderFAQItem = ({ item }: ListRenderItemInfo<FAQItem>) => (
    <View className="border-b border-gray-600 p-4">
      <TouchableOpacity
        onPress={() => toggleExpand(item.id)}
        className="flex-row justify-between items-center"
      >
        <Text className="text-white font-semibold sm:pr-10 max-sm:max-w-[300px] sm:py-4 sm:text-2xl text-base">
          {item.question}
        </Text>
        <View className="w-fit">
          {expandedItem === item.id ? (
            <Feather name="chevron-up" color="#FFFFFF" size={20} />
          ) : (
            <Feather name="chevron-down" color="#FFFFFF" size={20} />
          )}
        </View>
      </TouchableOpacity>
      {expandedItem === item.id && (
        <Text className="text-gray-400 mt-2">{item.answer}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#020617] min-h-screen">
      <View className="flex-1 bg-[#020617] px-4">
        <View className="flex-row items-center mt-3">
          <DrawerMenuButton />
          <Text className="text-white flex-1 text-center font-semibold sm:text-3xl text-xl">
            FAQs
          </Text>
          <View className="w-6" />
        </View>

        {/* Search Bar */}
        <View className="bg-[#1E293B] px-7 mt-7 py-5 rounded-[20px]">
          <Text className="sm:text-2xl text-base mt-3 text-white">
            Search Your Questions
          </Text>
          <View className="bg-[#475569] rounded-full mt-5 mb-4 p-3 flex-row items-center">
            <TextInput
              placeholder="Search"
              placeholderTextColor="#6b7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="text-white ml-2 flex-1 sm:text-xl text-base"
            />
            <Feather name="search" color="#6b7280" size={20} className="sm:hidden" />
            <Feather name="search" color="#6b7280" size={30} className="max-sm:hidden" />
          </View>
        </View>

        {/* FAQ List */}
        <FlatList
          data={faqData.filter((item) =>
            item.question.toLowerCase().includes(searchQuery.toLowerCase())
          )}
          renderItem={renderFAQItem}
          keyExtractor={(item) => item.id.toString()}
        />
      </View>
    </SafeAreaView>
  );
};

export default FAQScreen;
