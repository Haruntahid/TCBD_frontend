import React, { useState, useMemo, useRef } from 'react';
import { useInventory } from '@/hooks/useInventory';
import { usePermissions } from '@/hooks/usePermissions';
import { useExport } from '@/hooks/useExport';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Modal } from '../ui/modal';
import Papa from 'papaparse';
import { toast } from 'sonner';
import { 
  Search, Plus, Trash2, Download, FileText, 
  Upload, Settings2, Pencil, AlertCircle
} from 'lucide-react';
import type { InventoryItem } from '@/types/inventory';
import { getErrorMessage } from '@/lib/errors';

export const InventoryView = () => {
  const { items, loading, deleteBatch, deleteItem, updateItem, addItem } = useInventory();
  const { canDeleteProducts, canUpdateStock, canExport } = usePermissions();
  const { exportCSV, exportPDF } = useExport();

  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<InventoryItem> | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCSVValue = (row: Record<string, unknown>, key: string) => {
    const normalizedKey = key.toLowerCase();
    const entry = Object.entries(row).find(([header]) => header.trim().toLowerCase() === normalizedKey);
    return typeof entry?.[1] === 'string' ? entry[1].trim() : entry?.[1];
  };

  const filteredItems = useMemo(() => {
    if (!search) return items;
    const lowerSearch = search.toLowerCase();
    return items.filter(item => 
      item.name.toLowerCase().includes(lowerSearch) || 
      item.sku.toLowerCase().includes(lowerSearch) ||
      item.category.toLowerCase().includes(lowerSearch)
    );
  }, [items, search]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map(i => i.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBatchDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.size} items?`)) {
      try {
        await deleteBatch(Array.from(selectedIds));
        setSelectedIds(new Set());
      } catch {
        // Error toast is shown by hook
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          if (!Array.isArray(results.data) || results.data.length === 0) {
            throw new Error('CSV file has no data rows');
          }

          let importedCount = 0;
          for (const row of results.data as Record<string, unknown>[]) {
            const name = String(getCSVValue(row, 'Name') ?? '');
            const sku = String(getCSVValue(row, 'SKU') ?? '');
            const category = String(getCSVValue(row, 'Category') ?? 'Uncategorized');
            const quantity = Number(getCSVValue(row, 'Quantity') ?? 0);
            const threshold = Number(getCSVValue(row, 'Threshold') ?? 5);
            const price = Number(getCSVValue(row, 'Price') ?? 0);
            const supplier = String(getCSVValue(row, 'Supplier') ?? 'Unknown');

            if (name && sku) {
               await addItem({
                 name,
                 sku,
                 category: category || 'Uncategorized',
                 quantity: Number.isFinite(quantity) ? quantity : 0,
                 threshold: Number.isFinite(threshold) ? threshold : 5,
                 price: Number.isFinite(price) ? price : 0,
                 supplier: supplier || 'Unknown'
               });
               importedCount += 1;
            }
          }

          if (importedCount === 0) {
            throw new Error('No valid rows found. Expected at least Name and SKU columns.');
          }

          toast.success(`Import completed. ${importedCount} items added.`);
        } catch (error) {
          toast.error(getErrorMessage(error, 'Error during import processing'));
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
      },
      error: (error) => {
        toast.error(getErrorMessage(error, 'Failed to parse CSV file'));
      }
    });
  };

  const openEditModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem({ ...item });
    } else {
      setEditingItem({
        sku: '',
        name: '',
        category: '',
        quantity: 0,
        threshold: 5,
        price: 0,
        supplier: ''
      });
    }
    setEditModalOpen(true);
  };

  const saveEdit = async () => {
    if (!editingItem?.name || !editingItem?.sku) {
      toast.error('Name and SKU are required.');
      return;
    }
    try {
      if (editingItem.id) {
        await updateItem(editingItem.id, editingItem);
      } else {
        await addItem(editingItem as Omit<InventoryItem, 'id' | 'lastUpdated'>);
      }
      setEditModalOpen(false);
    } catch {
      // Error handled in hook
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Data</h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {canUpdateStock && (
            <Button onClick={() => openEditModal()} size="sm" className="gap-2">
              <Plus size={16} /> New Product
            </Button>
          )}

          {canDeleteProducts && selectedIds.size > 0 && (
            <Button variant="destructive" size="sm" onClick={handleBatchDelete} className="gap-2">
              <Trash2 size={16} /> Delete ({selectedIds.size})
            </Button>
          )}

          {canExport && (
            <div className="flex gap-2 ml-auto">
              <input 
                type="file" 
                ref={fileInputRef} 
                accept=".csv" 
                className="hidden" 
                onChange={handleFileUpload} 
              />
              <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} title="Import CSV">
                <Upload size={16} />
              </Button>
              <Button size="sm" variant="outline" onClick={() => exportCSV(filteredItems)} title="Export CSV">
                <FileText size={16} />
              </Button>
              <Button size="sm" variant="outline" onClick={() => exportPDF(filteredItems)} title="Export PDF">
                <Download size={16} />
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border rounded-lg flex-1 flex flex-col overflow-hidden shadow-sm">
        <div className="p-4 border-b flex items-center gap-4">
          <Input 
            placeholder="Search products by name, sku, or category..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md h-9"
            icon={<Search size={16} />}
          />
          <Button variant="outline" size="sm" className="h-9 gap-2">
            <Settings2 size={16} /> Filters
          </Button>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-10">
              <TableRow>
                <TableHead className="w-[40px] text-center">
                  <input 
                    type="checkbox" 
                    className="cursor-pointer accent-primary h-4 w-4 rounded"
                    checked={selectedIds.size === filteredItems.length && items.length > 0}
                    onChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Product details</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-primary/20 animate-bounce" />
                      Loading inventory...
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    No items match your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map(item => {
                  const isLowStock = item.quantity <= item.threshold && item.quantity > 0;
                  const isOutOfStock = item.quantity === 0;

                  return (
                    <TableRow key={item.id} data-state={selectedIds.has(item.id) ? 'selected' : undefined}>
                      <TableCell className="text-center">
                         <input 
                          type="checkbox" 
                          className="cursor-pointer accent-primary h-4 w-4 rounded"
                          checked={selectedIds.has(item.id)}
                          onChange={() => toggleSelect(item.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">{item.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 font-mono">{item.sku}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">{item.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant={isOutOfStock ? "destructive" : isLowStock ? "warning" : "success"}>
                            {item.quantity} in stock
                          </Badge>
                          {isLowStock && <AlertCircle size={14} className="text-yellow-500" />}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        ${item.price.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-2">
                            {canUpdateStock && (
                              <Button variant="ghost" size="icon" onClick={() => openEditModal(item)} className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                <Pencil size={16} />
                              </Button>
                            )}
                            {canDeleteProducts && (
                               <Button variant="ghost" size="icon" onClick={() => void deleteItem(item.id)} className="h-8 w-8 text-destructive hover:bg-destructive/10">
                                <Trash2 size={16} />
                               </Button>
                            )}
                         </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Modal 
        isOpen={isEditModalOpen} 
        onClose={() => setEditModalOpen(false)} 
        title={editingItem?.id ? "Edit Product" : "New Product"}
      >
        {editingItem && (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="name" className="text-right text-sm font-medium">Name</label>
              <Input 
                id="name" 
                value={editingItem.name} 
                onChange={(e) => setEditingItem({...editingItem, name: e.target.value})} 
                className="col-span-3" 
                disabled={!canUpdateStock && !canDeleteProducts}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="sku" className="text-right text-sm font-medium">SKU</label>
              <Input 
                id="sku" 
                value={editingItem.sku} 
                onChange={(e) => setEditingItem({...editingItem, sku: e.target.value})} 
                className="col-span-3 font-mono" 
                disabled={canUpdateStock && !canDeleteProducts && !!editingItem.id} // Sales role cannot change SKU of existing products
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="quantity" className="text-right text-sm font-medium">Stock</label>
              <div className="col-span-3 flex gap-2">
                <Input 
                  id="quantity" 
                  type="number"
                  value={editingItem.quantity} 
                  onChange={(e) => setEditingItem({...editingItem, quantity: parseInt(e.target.value) || 0})} 
                />
                <Button variant="outline" onClick={() => setEditingItem({...editingItem, quantity: (editingItem.quantity || 0) + 1})} type="button">+</Button>
                <Button variant="outline" onClick={() => setEditingItem({...editingItem, quantity: Math.max(0, (editingItem.quantity || 0) - 1)})} type="button">-</Button>
              </div>
            </div>
            {(canDeleteProducts || !editingItem.id) && (
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="price" className="text-right text-sm font-medium">Price ($)</label>
                <Input 
                  id="price" 
                  type="number"
                  step="0.01"
                  value={editingItem.price} 
                  onChange={(e) => setEditingItem({...editingItem, price: parseFloat(e.target.value) || 0})} 
                  className="col-span-3" 
                />
              </div>
            )}
            <div className="flex justify-end mt-4 gap-2">
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>Cancel</Button>
              <Button onClick={saveEdit}>Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
