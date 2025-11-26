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
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerContact: string;
  item: string;
  quantity: number;
  finalPrice: number; // The negotiated price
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
  NEGOTIATOR = 'NEGOTIATOR',
  ORDER_FORM = 'ORDER_FORM', // New view for filling details
  ORDERS = 'ORDERS',
  PROFILE = 'PROFILE'
}