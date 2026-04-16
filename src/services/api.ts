import axios from 'axios';
import type { InventoryItem, ActivityLog } from '../types/inventory';

// Initial Mock Data
const MOCK_INVENTORY: InventoryItem[] = [
  { id: '1', sku: 'ELEC-001', name: 'MacBook Pro 16"', category: 'Laptops', quantity: 45, threshold: 10, price: 2499, supplier: 'Apple Inc.', lastUpdated: new Date().toISOString() },
  { id: '2', sku: 'ELEC-002', name: 'Logitech MX Master 3S', category: 'Accessories', quantity: 8, threshold: 15, price: 99, supplier: 'Logitech', lastUpdated: new Date().toISOString() },
  { id: '3', sku: 'ELEC-003', name: 'Dell UltraSharp 27"', category: 'Monitors', quantity: 0, threshold: 5, price: 599, supplier: 'Dell', lastUpdated: new Date().toISOString() },
  { id: '4', sku: 'ELEC-004', name: 'Keychron Q1 Pro', category: 'Accessories', quantity: 12, threshold: 5, price: 199, supplier: 'Keychron', lastUpdated: new Date().toISOString() },
  { id: '5', sku: 'ELEC-005', name: 'Sony WH-1000XM5', category: 'Audio', quantity: 23, threshold: 10, price: 398, supplier: 'Sony', lastUpdated: new Date().toISOString() },
  { id: '6', sku: 'ELEC-006', name: 'Samsung 980 PRO 2TB', category: 'Storage', quantity: 105, threshold: 20, price: 159, supplier: 'Samsung', lastUpdated: new Date().toISOString() },
  { id: '7', sku: 'ELEC-007', name: 'Anker 737 Power Bank', category: 'Accessories', quantity: 3, threshold: 10, price: 149, supplier: 'Anker', lastUpdated: new Date().toISOString() },
];

const MOCK_ACTIVITY: ActivityLog[] = [];

// Initialize local storage if empty
if (!localStorage.getItem('mock_inventory')) {
  localStorage.setItem('mock_inventory', JSON.stringify(MOCK_INVENTORY));
}
if (!localStorage.getItem('mock_activity')) {
  localStorage.setItem('mock_activity', JSON.stringify(MOCK_ACTIVITY));
}

export const getInventory = (): InventoryItem[] => JSON.parse(localStorage.getItem('mock_inventory') || '[]');
export const setInventory = (data: InventoryItem[]) => localStorage.setItem('mock_inventory', JSON.stringify(data));

const getActivity = (): ActivityLog[] => JSON.parse(localStorage.getItem('mock_activity') || '[]');
const addActivity = (log: ActivityLog) => {
  const current = getActivity();
  localStorage.setItem('mock_activity', JSON.stringify([log, ...current].slice(0, 50))); // Keep last 50
};

export const api = axios.create({
  baseURL: '/api',
  timeout: 5000,
});

// Mock interceptor to simulate network delays and backend logic
api.interceptors.request.use(async (config) => {
  // Simulate network delay for realism
  await new Promise(resolve => setTimeout(resolve, 400));

  const url = config.url || '';
  const method = config.method?.toLowerCase() || 'get';
  let responseData: any = null;

  if (url === '/inventory') {
    if (method === 'get') {
      responseData = getInventory();
    } else if (method === 'post') {
      const newItem = { ...JSON.parse(config.data as string), id: Math.random().toString(36).substr(2, 9), lastUpdated: new Date().toISOString() };
      const current = getInventory();
      setInventory([newItem, ...current]);
      responseData = newItem;
    }
  }

  if (url.startsWith('/inventory/')) {
    const parts = url.split('/');
    const id = parts[parts.length - 1]; // /inventory/:id
    const current = getInventory();
    
    if (method === 'put') {
      const updates = JSON.parse(config.data as string);
      const updated = current.map(item => item.id === id ? { ...item, ...updates, lastUpdated: new Date().toISOString() } : item);
      setInventory(updated);
      responseData = updated.find(item => item.id === id);
    } else if (method === 'delete') {
      setInventory(current.filter(item => item.id !== id));
      responseData = { success: true };
    }
  }

  if (url === '/inventory/batch') {
    if (method === 'delete') {
      const ids = JSON.parse(config.data as string).ids;
      const current = getInventory();
      setInventory(current.filter(item => !ids.includes(item.id)));
      responseData = { success: true };
    }
  }

  if (url === '/activity') {
    if (method === 'get') {
      responseData = getActivity();
    } else if (method === 'post') {
      addActivity(JSON.parse(config.data as string));
      responseData = { success: true };
    }
  }

  // Override the adapter to prevent actual HTTP requests
  config.adapter = async () => {
    return {
      data: responseData,
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    } as any;
  };

  return config;
});

export default api;
