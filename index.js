// Polyfill Buffer for Azure Storage SDK
import { Buffer } from '@craftzdog/react-native-buffer';
global.Buffer = Buffer;

import 'expo-router/entry';
