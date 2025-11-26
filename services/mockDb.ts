import { Order, Product, SessionRecord, ChartDataPoint, TimeRange } from '../types';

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

  getAllOrders: (): Order[] => {
    return MockDB.getOrders();
  },

  addOrder: (order: Order): void => {
    const orders = MockDB.getOrders();
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  },

  getRecordings: (): SessionRecord[] => {
    const data = localStorage.getItem(RECORDINGS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveRecording: (record: SessionRecord): void => {
    const records = MockDB.getRecordings();
    const { audioBlob, ...metadata } = record; 
    records.unshift(metadata as SessionRecord);
    localStorage.setItem(RECORDINGS_KEY, JSON.stringify(records));
  },

  // Generate Mock Chart Data for Admin Dashboard
  getChartData: (range: TimeRange): ChartDataPoint[] => {
    const labels = [];
    const count = range === 'week' ? 7 : range === 'month' ? 30 : 12;
    const data: ChartDataPoint[] = [];

    const now = new Date();

    for (let i = count - 1; i >= 0; i--) {
      let label = '';
      if (range === 'year') {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        label = d.toLocaleString('default', { month: 'short' });
      } else {
        const d = new Date();
        d.setDate(now.getDate() - i);
        label = d.toLocaleDateString('default', { day: 'numeric', month: 'short' });
      }

      // Simulate random realistic data
      const sales = Math.floor(Math.random() * 500000) + 100000;
      const profit = Math.floor(sales * 0.25);
      // Occasional loss simulation
      const loss = Math.random() > 0.8 ? Math.floor(Math.random() * 50000) : 0;

      data.push({ label, sales, profit, loss });
    }
    return data;
  }
};