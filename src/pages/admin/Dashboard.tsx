import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShoppingBag, 
  Package, 
  Users, 
  TrendingUp,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockItems: number;
  totalRevenue: number;
}

interface RecentOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  status: string;
  total_price: number;
  created_at: string;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    lowStockItems: 0,
    totalRevenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isAdminOrAbove } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Fetch products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // Fetch low stock items
      const { count: lowStockCount } = await supabase
        .from('product_sizes')
        .select('*', { count: 'exact', head: true })
        .lt('stock', 10);

      const totalRevenue = orders?.reduce((sum, order) => sum + Number(order.total_price), 0) || 0;
      const pendingOrders = orders?.filter(o => o.status === 'pending').length || 0;

      setStats({
        totalOrders: orders?.length || 0,
        pendingOrders,
        totalProducts: productsCount || 0,
        lowStockItems: lowStockCount || 0,
        totalRevenue,
      });

      setRecentOrders((orders || []).slice(0, 5) as RecentOrder[]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString('bn-BD')}`;
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
    };
    const labels: Record<string, string> = {
      pending: 'পেন্ডিং',
      confirmed: 'কনফার্মড',
      shipped: 'শিপড',
      delivered: 'ডেলিভার্ড',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.pending}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const statCards = [
    { 
      label: 'মোট অর্ডার', 
      value: stats.totalOrders.toString(), 
      icon: ShoppingBag, 
      color: 'bg-primary/10 text-primary' 
    },
    { 
      label: 'পেন্ডিং অর্ডার', 
      value: stats.pendingOrders.toString(), 
      icon: Package, 
      color: 'bg-yellow-100 text-yellow-700' 
    },
    { 
      label: 'মোট প্রোডাক্ট', 
      value: stats.totalProducts.toString(), 
      icon: Users, 
      color: 'bg-blue-100 text-blue-700',
      show: isAdminOrAbove
    },
    { 
      label: 'মোট রেভিনিউ', 
      value: formatCurrency(stats.totalRevenue), 
      icon: TrendingUp, 
      color: 'bg-green-100 text-green-700' 
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">ড্যাশবোর্ড</h1>
        <p className="text-muted-foreground">আপনার ব্যবসার সারসংক্ষেপ</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.filter(s => s.show !== false).map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Low Stock Alert */}
      {isAdminOrAbove && stats.lowStockItems > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <p className="text-yellow-800">
              <strong>{stats.lowStockItems}টি</strong> প্রোডাক্টের স্টক কম (১০ এর নিচে)
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>সাম্প্রতিক অর্ডার</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">কোনো অর্ডার নেই</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">অর্ডার আইডি</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">কাস্টমার</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">ফোন</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">স্ট্যাটাস</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">মূল্য</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                      <td className="p-3 text-sm font-medium text-foreground">{order.order_number}</td>
                      <td className="p-3 text-sm text-foreground">{order.customer_name}</td>
                      <td className="p-3 text-sm text-muted-foreground">{order.customer_phone}</td>
                      <td className="p-3">{getStatusBadge(order.status)}</td>
                      <td className="p-3 text-sm font-medium text-foreground">{formatCurrency(Number(order.total_price))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
