// ChatScreen.tsx updated with in-app reporting form, posts to backend to email yousuf@eilaajverse.io

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { AiDoctor, MiniAiDoctor } from '@/assets/images';
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";
import { useNavigation } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeRequest } from '@/utils/axios';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';

interface Message {
  text: string;
  sender: 'user' | 'bot';
  isTyping?: boolean;
}

type ApiAiMessage = {
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
};

type PublicAiHistoryItem = {
  role: 'user' | 'assistant';
  content: string;
};

const AI_DOCTOR_CONVERSATION_ID_KEY = 'ai-doctor-conversation-id';

const ChatScreen: React.FC = () => {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportedMessage, setReportedMessage] = useState('');
  const [conversationId, setConversationId] = useState('default');
  const scrollViewRef = useRef<ScrollView>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigation = useNavigation();
  const showSkeleton = useScreenSkeleton();

  const buildHistoryPayload = (history: Message[]): PublicAiHistoryItem[] =>
    history
      .filter((entry) => Boolean(entry.text) && !entry.isTyping)
      .map((entry) => ({
        role: entry.sender === 'user' ? 'user' : 'assistant',
        content: entry.text,
      }));

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const token = await AsyncStorage.getItem('medi-app-token');
        if (!token) {
          setChatHistory([{ text: 'Welcome to AI Doctor!', sender: 'bot', isTyping: false }]);
          return;
        }

        const storedConversationId =
          (await AsyncStorage.getItem(AI_DOCTOR_CONVERSATION_ID_KEY))?.trim() || 'default';
        if (storedConversationId !== conversationId) {
          setConversationId(storedConversationId);
        }
        await AsyncStorage.setItem(AI_DOCTOR_CONVERSATION_ID_KEY, storedConversationId);

        const data = await makeRequest<{ messages: ApiAiMessage[] }>({
          url: `ai-messages?conversationId=${encodeURIComponent(storedConversationId)}&limit=100`,
          method: 'GET',
          token,
        });

        const mapped: Message[] = (data?.messages || []).map((m) => ({
          text: m.content,
          sender: m.role === 'assistant' ? 'bot' : 'user',
          isTyping: false,
        }));

        setChatHistory(
          mapped.length
            ? mapped
            : [{ text: 'Welcome to AI Doctor!', sender: 'bot', isTyping: false }],
        );
      } catch (error) {
        setChatHistory([{ text: 'Welcome to AI Doctor!', sender: 'bot', isTyping: false }]);
      }
    };

    void loadHistory();
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: 'Ai Doctor',
      headerStyle: { backgroundColor: '#020617' },
      headerTintColor: '#ffffff',
      headerTitleAlign: 'center',
      headerLeft: () => <DrawerMenuButton />,
    });
  }, [navigation]);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const simulateTyping = (fullMessage: string, messageIndex: number) => {
    let currentText = '';
    const words = fullMessage.split(' ');
    let wordIndex = 0;

    const typeWord = () => {
      if (wordIndex < words.length) {
        currentText += (wordIndex > 0 ? ' ' : '') + words[wordIndex];
        setChatHistory(prev => {
          const newHistory = [...prev];
          newHistory[messageIndex] = { text: currentText, sender: 'bot', isTyping: true };
          return newHistory;
        });
        wordIndex++;
        typingTimeoutRef.current = setTimeout(typeWord, Math.random() * 100 + 50);
      } else {
        setChatHistory(prev => {
          const newHistory = [...prev];
          newHistory[messageIndex] = { text: fullMessage, sender: 'bot', isTyping: false };
          return newHistory;
        });
      }
    };

    typeWord();
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userMessage: Message = { text: message.trim(), sender: 'user' };
    const rawPrompt = message.trim();
    const historyPayload = buildHistoryPayload(chatHistory);
    setMessage('');
    setLoading(true);

    let botMessageIndex = -1;
    setChatHistory((prev) => {
      botMessageIndex = prev.length + 1;
      return [...prev, userMessage, { text: '', sender: 'bot', isTyping: true }];
    });

    try {
      const token = await AsyncStorage.getItem('medi-app-token');
      if (!token) {
        const responseData = await makeRequest<{ body: string }>({
          url: 'ai-public-prompt',
          method: 'POST',
          body: { prompt: rawPrompt, history: historyPayload },
        });

        if (botMessageIndex < 0) {
          throw new Error('Unable to render AI response.');
        }
        simulateTyping(responseData.body, botMessageIndex);
        return;
      }

      const storedConversationId =
        (await AsyncStorage.getItem(AI_DOCTOR_CONVERSATION_ID_KEY))?.trim() || 'default';
      if (storedConversationId !== conversationId) {
        setConversationId(storedConversationId);
      }
      await AsyncStorage.setItem(AI_DOCTOR_CONVERSATION_ID_KEY, storedConversationId);

      const responseData = await makeRequest<{ body: string }>({
        url: 'ai-prompt',
        method: 'POST',
        body: { prompt: rawPrompt, conversationId: storedConversationId },
        token,
      });

      if (botMessageIndex < 0) {
        throw new Error('Unable to render AI response.');
      }
      simulateTyping(responseData.body, botMessageIndex);
    } catch (error) {
      const apiMessage =
        typeof (error as any)?.userMessage === 'string' ? (error as any).userMessage : undefined;
      Alert.alert('Error', apiMessage || 'Failed to communicate with AI.');
      // Remove the last (typing) placeholder message.
      setChatHistory((prev) => (prev.length ? prev.slice(0, -1) : prev));
    } finally {
      setLoading(false);
    }
  };

  const openReport = (message: string) => {
    setReportedMessage(message);
    setReportText('');
    setReportVisible(true);
  };

  const submitReport = async () => {
    if (!reportText.trim()) {
      Alert.alert('Please describe the issue.');
      return;
    }

    try {
      await makeRequest({
        url: 'report',
        method: 'POST',
        body: {
          message: reportedMessage,
          reason: reportText,
          sendTo: 'yousuf@eilaajverse.io'
        },
      });

      Alert.alert('Report Submitted', 'Thank you for your feedback.');
      setReportVisible(false);
    } catch (error) {
      Alert.alert('Error', 'Could not submit report.');
    }
  };

  const renderMessage = (chat: Message, index: number) => (
    <View key={index} style={{ flexDirection: 'row', justifyContent: chat.sender === 'user' ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
      {chat.sender === 'bot' && (
        <Image source={MiniAiDoctor} style={{ width: 32, height: 32, marginRight: 8 }} />
      )}
      <View style={{ maxWidth: '75%' }}>
        <View style={{ width: 'auto', backgroundColor: chat.sender === 'user' ? '#1FDCC7' : '#1E293B', padding: 12, borderRadius: 16 }}>
          {chat.sender === 'bot' && chat.isTyping && !chat.text ? (
            <Text style={{ color: '#fff' }}>Thinking<TypingIndicator /></Text>
          ) : (
            <Text style={{ color: chat.sender === 'user' ? '#000' : '#fff', fontSize: 16 }}>{chat.text}{chat.isTyping && <TypingIndicator />}</Text>
          )}
        </View>
        {chat.sender === 'bot' && !chat.isTyping && (
          <TouchableOpacity onPress={() => openReport(chat.text)} style={{ marginTop: 4 }}>
            <Text style={{ color: '#f87171', fontSize: 13, textDecorationLine: 'underline' }}>Report</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const TypingIndicator = () => {
    const [dots, setDots] = useState('...');
    useEffect(() => {
      const interval = setInterval(() => setDots(prev => (prev.length >= 3 ? '.' : prev + '.')), 500);
      return () => clearInterval(interval);
    }, []);
    return <Text style={{ color: '#9CA3AF' }}>{dots}</Text>;
  };

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#0A0E1F' }}
      behavior="padding"
      keyboardVerticalOffset={100}
    >
      <View style={{ flex: 1, padding: 24, paddingTop: 32 }}>
        <ScrollView ref={scrollViewRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <Image source={AiDoctor} style={{ width: 200, height: 200 }} resizeMode="contain" />
            <Text style={{ color: 'white', fontSize: 18, fontWeight: '600', marginTop: 8 }}>Hi! How can I help you?</Text>
            <Text style={{ color: '#9CA3AF', textAlign: 'center', marginTop: 8 }}>
              Disclaimer: The AI Doctor provides advice based on your input; the company/app is not responsible for any outcomes.
            </Text>
          </View>
          {chatHistory.map(renderMessage)}
        </ScrollView>

        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C243D', borderRadius: 999, padding: 12 }}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type here..."
            placeholderTextColor="#9CA3AF"
            style={{ flex: 1, color: 'white', fontSize: 16 }}
            multiline={true}
          />
          <TouchableOpacity onPress={handleSendMessage} disabled={loading} style={{ marginLeft: 12 }}>
            {message.trim() ? (
              <Ionicons name="send" size={24} color="#1FDCC7" />
            ) : (
              <Feather name="edit-3" size={24} color="#475569" />
            )}
          </TouchableOpacity>
        </View>

        <Modal visible={reportVisible} transparent animationType="slide">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 }}>
            <View style={{ backgroundColor: '#1f2937', borderRadius: 12, padding: 20 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#fff' }}>Report Message</Text>
              <ScrollView style={{ maxHeight: 100, marginBottom: 8 }}>
                <Text style={{ color: '#DC2626' }}>{reportedMessage}</Text>
              </ScrollView>
              <TextInput
                placeholder="Describe the issue..."
                placeholderTextColor="#9CA3AF"
                value={reportText}
                onChangeText={setReportText}
                multiline
                numberOfLines={4}
                style={{ borderColor: '#ddd', borderWidth: 1, color: '#9CA3AF', textAlignVertical: 'top', borderRadius: 8, padding: 10, marginBottom: 12 }}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <TouchableOpacity onPress={() => setReportVisible(false)}>
                  <Text style={{ color: '#475569' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={submitReport}>
                  <Text style={{ color: '#1FDCC7' }}>Submit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;

