import { FinancialSummary } from './FinancialSummary';
import { LowStockAlerts } from './LowStockAlerts';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { usePermissions } from '@/hooks/usePermissions';
import { PackagePlus, RefreshCcw, FileText } from 'lucide-react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const { isSales } = usePermissions();

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Review system status and inventory health.</p>
      </div>

      <LowStockAlerts />
      <FinancialSummary />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground py-10 text-center border border-dashed rounded-lg">
              Activity log implementation coming soon.
            </div>
          </CardContent>
        </Card>

        {isSales && (
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button asChild variant="outline" className="w-full justify-start gap-2 h-12">
                <Link to="/inventory">
                  <PackagePlus size={18} />
                  Update Stock Level
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 h-12">
                <RefreshCcw size={18} />
                Sync with Warehouse (wip)
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 h-12">
                <FileText size={18} />
                Generate Shift Report
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
