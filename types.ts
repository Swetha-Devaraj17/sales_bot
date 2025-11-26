export interface Product {
  id: string;
  name: string;
  basePrice: number;
  targetPrice: number;
  description: string;
  stock: number;
  imageUrl: string;
}

export interface UserProfile {
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  city: string;
  pincode: string;
}

export interface User {
  id: string;
  email: string;
  profile: UserProfile;
  role: 'user' | 'admin';
  joinedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerContact: string;
  item: string;
  quantity: number;
  finalPrice: number; // The negotiated price
  basePriceAtSale: number; // To calculate profit
  deliveryAddress: string;
  status: 'Draft_Negotiated' | 'Confirmed' | 'Shipped' | 'Cancelled';
  timestamp: string;
  transcriptId?: string;
}

export interface TranscriptEntry {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface SessionRecord {
  id: string;
  date: string;
  audioBlob?: Blob;
  transcript: TranscriptEntry[];
}

export enum ViewState {
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  NEGOTIATOR = 'NEGOTIATOR',
  ORDER_FORM = 'ORDER_FORM', // New view for filling details
  ORDERS = 'ORDERS',
  PROFILE = 'PROFILE'
}

export type Theme = 'light' | 'dark';

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Aoede';
export type SpeechSpeed = 'normal' | 'fast' | 'slow';

export interface VoiceSettings {
  name: VoiceName;
  speed: SpeechSpeed;
}

export type TimeRange = 'week' | 'month' | 'year';

export interface ChartDataPoint {
  label: string;
  sales: number;
  profit: number;
  loss: number;
}