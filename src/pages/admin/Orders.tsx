import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Loader2, Eye, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface OrderItem {
  id: string;
  product_size_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product_sizes?: {
    size_name: string;
    product_colors?: {
      color_name: string;
      products?: {
        name: string;
      }
    }
  }
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  total_price: number;
  discount_amount: number | null;
  shipping_fee?: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';

  notes: string | null;
  created_at: string;
}

const statusOptions = [
  { value: 'pending', label: 'পেন্ডিং' },
  { value: 'confirmed', label: 'কনফার্মড' },
  { value: 'shipped', label: 'শিপড' },
  { value: 'delivered', label: 'ডেলিভার্ড' },
];

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isItemsLoading, setIsItemsLoading] = useState(false);
  const { isAdminOrAbove } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (selectedOrder && isDetailOpen) {
      fetchOrderItems(selectedOrder.id);
    }
  }, [selectedOrder, isDetailOpen]);

  const fetchOrderItems = async (orderId: string) => {
    setIsItemsLoading(true);
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select(`
          *,
          product_sizes:product_size_id (
            size_name,
            product_colors:product_color_id (
              color_name,
              products:product_id (
                name
              )
            )
          )
        `)
        .eq('order_id', orderId);

      if (error) throw error;
      setOrderItems(data as any[]);
    } catch (error) {
      console.error('Error fetching order items:', error);
      toast.error('অর্ডারের আইটেম লোড করতে সমস্যা হয়েছে');
    } finally {
      setIsItemsLoading(false);
    }
  };

  useEffect(() => {
    filterOrders();
  }, [orders, searchQuery, statusFilter]);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders((data || []) as Order[]);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('অর্ডার লোড করতে সমস্যা হয়েছে');
    } finally {
      setIsLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.order_number.toLowerCase().includes(query) ||
          order.customer_name.toLowerCase().includes(query) ||
          order.customer_phone.includes(query)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus as 'pending' | 'confirmed' | 'shipped' | 'delivered' })
        .eq('id', orderId);

      if (error) throw error;
      toast.success('স্ট্যাটাস আপডেট হয়েছে');
      fetchOrders();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('আপনি কি নিশ্চিত এই অর্ডার ডিলিট করতে চান?')) return;

    try {
      const { error } = await supabase.from('orders').delete().eq('id', orderId);
      if (error) throw error;
      toast.success('অর্ডার ডিলিট হয়েছে');
      fetchOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      toast.error('অর্ডার ডিলিট করতে সমস্যা হয়েছে');
    }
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
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">অর্ডার ম্যানেজমেন্ট</h1>
        <p className="text-muted-foreground">সব অর্ডার দেখুন এবং পরিচালনা করুন</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="অর্ডার আইডি, নাম বা ফোন খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="স্ট্যাটাস ফিল্টার" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">সব স্ট্যাটাস</SelectItem>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>অর্ডার লিস্ট ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">কোনো অর্ডার পাওয়া যায়নি</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">অর্ডার আইডি</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">কাস্টমার</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">ফোন</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">মূল্য</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">স্ট্যাটাস</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                      <td className="p-3 text-sm font-medium text-foreground">{order.order_number}</td>
                      <td className="p-3 text-sm text-foreground">{order.customer_name}</td>
                      <td className="p-3 text-sm text-muted-foreground">{order.customer_phone}</td>
                      <td className="p-3 text-sm font-medium text-foreground">৳{order.total_price}</td>
                      <td className="p-3">
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleStatusChange(order.id, value)}
                        >
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsDetailOpen(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {isAdminOrAbove && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteOrder(order.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>অর্ডার বিস্তারিত</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">অর্ডার আইডি</p>
                  <p className="font-medium">{selectedOrder.order_number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">স্ট্যাটাস</p>
                  {getStatusBadge(selectedOrder.status)}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">কাস্টমার</p>
                  <p className="font-medium">{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">ফোন</p>
                  <p className="font-medium">{selectedOrder.customer_phone}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">ঠিকানা</p>
                  <p className="font-medium">{selectedOrder.customer_address}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground mb-2">অর্ডার আইটেম সমূহ</p>
                  {isItemsLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : orderItems.length > 0 ? (
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted">
                          <tr>
                            <th className="text-left p-2">প্রোডাক্ট</th>
                            <th className="text-center p-2">পরিমাণ</th>
                            <th className="text-right p-2">মূল্য</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderItems.map((item) => (
                            <tr key={item.id} className="border-t">
                              <td className="p-2">
                                <p className="font-medium">
                                  {item.product_sizes?.product_colors?.products?.name || 'Unknown Product'}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {item.product_sizes?.product_colors?.color_name}, {item.product_sizes?.size_name}
                                </p>
                              </td>
                              <td className="text-center p-2">{item.quantity}</td>
                              <td className="text-right p-2">৳{item.total_price}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">কোনো আইটেম পাওয়া যায়নি</p>
                  )}
                </div>
                {selectedOrder.discount_amount && selectedOrder.discount_amount > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">ছাড়</p>
                    <p className="font-medium text-green-600">-৳{selectedOrder.discount_amount}</p>
                  </div>
                )}
                {selectedOrder.shipping_fee && selectedOrder.shipping_fee > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">ডেলিভারি চার্জ</p>
                    <p className="font-medium">৳{selectedOrder.shipping_fee}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">মোট মূল্য</p>
                  <p className="font-bold text-lg">৳{selectedOrder.total_price}</p>
                </div>

                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">অর্ডারের তারিখ</p>
                  <p className="font-medium">{formatDate(selectedOrder.created_at)}</p>
                </div>
                {selectedOrder.notes && (
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">নোট</p>
                    <p className="font-medium">{selectedOrder.notes}</p>
                  </div>
                )}

              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Orders;
