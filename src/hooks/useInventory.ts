import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';
import type { InventoryItem } from '../types/inventory';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/errors';

export const useInventory = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<InventoryItem[]>('/inventory');
      setItems(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load inventory'));
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = async (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    try {
      const { data } = await api.post<InventoryItem>('/inventory', item);
      setItems(prev => [data, ...prev]);
      toast.success('Item added successfully');
      return data;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add item'));
      throw error;
    }
  };

  const updateItem = async (id: string, updates: Partial<InventoryItem>) => {
    try {
      const { data } = await api.put<InventoryItem>(`/inventory/${id}`, updates);
      setItems(prev => prev.map(item => item.id === id ? data : item));
      toast.success('Item updated');
      return data;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update item'));
      throw error;
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await api.delete(`/inventory/${id}`);
      setItems(prev => prev.filter(item => item.id !== id));
      toast.success('Item deleted');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete item'));
      throw error;
    }
  };

  const deleteBatch = async (ids: string[]) => {
    try {
      await api.delete('/inventory/batch', { data: { ids } });
      setItems(prev => prev.filter(item => !ids.includes(item.id)));
      toast.success(`${ids.length} items deleted`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete items'));
      throw error;
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return { items, loading, addItem, updateItem, deleteItem, deleteBatch, refresh: fetchInventory };
};
