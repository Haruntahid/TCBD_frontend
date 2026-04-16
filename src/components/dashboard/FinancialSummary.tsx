import { useInventory } from '@/hooks/useInventory';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { DollarSign, Package, AlertTriangle, TrendingUp } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

export const FinancialSummary = () => {
  const { items, loading } = useInventory();
  const { canViewFinancials } = usePermissions();

  if (!canViewFinancials) return null;

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    );
  }

  const totalValue = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const lowStockCount = items.filter(item => item.quantity > 0 && item.quantity <= item.threshold).length;
  const outOfStockCount = items.filter(item => item.quantity === 0).length;

  const stats = [
    { title: "Total Value", value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: DollarSign, color: "text-green-500" },
    { title: "Active Products", value: items.length.toString(), icon: Package, color: "text-blue-500" },
    { title: "Low Stock Items", value: lowStockCount.toString(), icon: AlertTriangle, color: "text-amber-500" },
    { title: "Out of Stock", value: outOfStockCount.toString(), icon: TrendingUp, color: "text-red-500" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
