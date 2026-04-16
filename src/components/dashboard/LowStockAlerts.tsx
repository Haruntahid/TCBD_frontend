import { useInventory } from '@/hooks/useInventory';
import { AlertTriangle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const LowStockAlerts = () => {
  const { items, loading } = useInventory();

  if (loading) return null;

  const lowStockItems = items.filter(item => item.quantity <= item.threshold);

  if (lowStockItems.length === 0) {
    return (
      <div className="bg-secondary/50 border border-border text-secondary-foreground px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
        <Info className="h-5 w-5 text-blue-500" />
        <span className="text-sm font-medium">All stock levels are optimal.</span>
      </div>
    );
  }

  return (
    <div className="mb-6 space-y-2">
      <AnimatePresence>
        {lowStockItems.slice(0, 3).map(item => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`border px-4 py-3 rounded-lg flex items-center justify-between ${
              item.quantity === 0 
                ? 'bg-destructive/10 border-destructive/20 text-destructive' 
                : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5" />
              <div>
                <span className="text-sm font-semibold block">{item.name} ({item.sku})</span>
                <span className="text-xs opacity-80">
                  {item.quantity === 0 ? 'Out of Stock' : `Only ${item.quantity} left in stock (Threshold: ${item.threshold})`}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      {lowStockItems.length > 3 && (
        <div className="text-xs text-muted-foreground text-right">
          + {lowStockItems.length - 3} more low stock items. Please check inventory.
        </div>
      )}
    </div>
  );
};
