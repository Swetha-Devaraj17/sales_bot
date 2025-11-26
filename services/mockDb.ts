import { Order, Product, SessionRecord } from '../types';

const ORDERS_KEY = 'salesbot_orders';
const RECORDINGS_KEY = 'salesbot_recordings';

// Initial Mock Inventory with INR Prices
export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'UltraBook Pro X1',
    basePrice: 75000,
    targetPrice: 85000,
    stock: 15,
    description: 'High-performance laptop with 32GB RAM and M3 chip.',
    imageUrl: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: 'p2',
    name: 'NoiseCancel Elite Headphones',
    basePrice: 12000,
    targetPrice: 18000,
    stock: 40,
    description: 'Industry leading noise cancellation with 40hr battery.',
    imageUrl: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: 'p3',
    name: 'SmartHome Hub Gen 4',
    basePrice: 6500,
    targetPrice: 9999,
    stock: 100,
    description: 'Centralize your home automation with AI integration.',
    imageUrl: 'https://picsum.photos/200/200?random=3'
  }
];

export const MockDB = {
  getOrders: (): Order[] => {
    const data = localStorage.getItem(ORDERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addOrder: (order: Order): void => {
    const orders = MockDB.getOrders();
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  },

  getRecordings: (): SessionRecord[] => {
    // Note: We don't save binary blobs to LS, just metadata/transcripts for this demo
    const data = localStorage.getItem(RECORDINGS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveRecording: (record: SessionRecord): void => {
    const records = MockDB.getRecordings();
    // Strip blob before saving to LS to avoid quota limits
    // In a real app, this would upload to Mongo GridFS or S3
    const { audioBlob, ...metadata } = record; 
    records.unshift(metadata as SessionRecord);
    localStorage.setItem(RECORDINGS_KEY, JSON.stringify(records));
  }
};