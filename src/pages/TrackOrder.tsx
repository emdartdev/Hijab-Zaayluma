import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Search, Package, Truck, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { trackOrder, Order } from '@/hooks/useOrders';

const statusSteps = [
  { key: 'pending', label: 'অর্ডার রিসিভ', labelBn: 'পেন্ডিং', icon: Clock },
  { key: 'confirmed', label: 'কনফার্মড', labelBn: 'কনফার্মড', icon: Package },
  { key: 'shipped', label: 'ডেলিভারির পথে', labelBn: 'শিপড', icon: Truck },
  { key: 'delivered', label: 'ডেলিভারি সম্পন্ন', labelBn: 'ডেলিভার্ড', icon: CheckCircle2 },
];

const TrackOrder = () => {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    setError('');
    setOrder(null);

    if (!orderId || !phone) {
      setError('অর্ডার আইডি ও ফোন নম্বর দিন');
      return;
    }

    setIsLoading(true);
    const result = await trackOrder(orderId, phone);
    setIsLoading(false);

    if (result.success && result.order) {
      setOrder(result.order);
    } else {
      setError(result.error || 'অর্ডার পাওয়া যায়নি');
    }
  };

  const getStatusIndex = (status: string) => {
    return statusSteps.findIndex((s) => s.key === status);
  };

  const getStatusLabel = (status: string) => {
    const step = statusSteps.find(s => s.key === status);
    return step?.labelBn || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Parse notes to extract color and size
  const parseNotes = (notes: string | null): { color?: string; size?: string } => {
    if (!notes) return {};
    const colorMatch = notes.match(/কালার:\s*([^,]+)/);
    const sizeMatch = notes.match(/সাইজ:\s*(\S+)/);
    return {
      color: colorMatch?.[1]?.trim(),
      size: sizeMatch?.[1]?.trim(),
    };
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border py-4">
        <div className="container mx-auto px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>হোমে ফিরে যান</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              অর্ডার ট্র্যাক করুন
            </h1>
            <p className="text-muted-foreground">
              আপনার অর্ডার আইডি ও ফোন নম্বর দিয়ে স্ট্যাটাস দেখুন
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="bg-card rounded-2xl p-6 shadow-card mb-8">
            <div className="space-y-4">
              <div>
                <Label htmlFor="orderId">অর্ডার আইডি</Label>
                <Input
                  id="orderId"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="উদাহরণ: HH202502040001"
                  className="uppercase"
                />
              </div>
              <div>
                <Label htmlFor="phone">মোবাইল নম্বর</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                />
              </div>
              <Button type="submit" variant="hero" size="lg" className="w-full gap-2" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                খুঁজুন
              </Button>
            </div>
          </form>

          {/* Results */}
          {searched && !isLoading && (
            <div className="animate-fade-up">
              {error && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                  <p className="text-destructive">{error}</p>
                </div>
              )}

              {order && (
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-muted-foreground text-sm">অর্ডার আইডি</p>
                      <p className="text-foreground font-semibold">{order.order_number}</p>
                    </div>
                    <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                      {getStatusLabel(order.status)}
                    </div>
                  </div>

                  {/* Progress Steps */}
                  <div className="mb-6">
                    <div className="flex justify-between relative">
                      {/* Progress Line */}
                      <div className="absolute top-5 left-0 right-0 h-0.5 bg-border">
                        <div 
                          className="h-full bg-primary transition-all duration-500"
                          style={{ 
                            width: `${(getStatusIndex(order.status) / (statusSteps.length - 1)) * 100}%` 
                          }}
                        />
                      </div>

                      {statusSteps.map((step, index) => {
                        const isCompleted = index <= getStatusIndex(order.status);
                        const isCurrent = index === getStatusIndex(order.status);
                        const Icon = step.icon;

                        return (
                          <div key={step.key} className="relative flex flex-col items-center">
                            <div 
                              className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${
                                isCompleted 
                                  ? 'bg-primary text-primary-foreground' 
                                  : 'bg-muted text-muted-foreground'
                              } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <p className={`text-xs mt-2 text-center ${isCompleted ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Order Details */}
                  <div className="bg-muted/50 rounded-xl p-4 space-y-3">
                    {parseNotes(order.notes).color && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">কালার</span>
                        <span className="text-foreground">{parseNotes(order.notes).color}</span>
                      </div>
                    )}
                    {parseNotes(order.notes).size && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">সাইজ</span>
                        <span className="text-foreground">{parseNotes(order.notes).size}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">পরিমাণ</span>
                      <span className="text-foreground">{order.quantity}টি</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">মোট মূল্য</span>
                      <span className="text-foreground font-medium">৳{order.total_price}</span>
                    </div>
                    {order.discount_amount && order.discount_amount > 0 && (
                      <div className="flex justify-between text-sm text-trust">
                        <span>ডিসকাউন্ট</span>
                        <span>-৳{order.discount_amount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">ডেলিভারি চার্জ</span>
                      <span className="text-foreground">৳{order.shipping_fee}</span>
                    </div>
                    <div className="flex justify-between text-sm">

                      <span className="text-muted-foreground">অর্ডারের তারিখ</span>
                      <span className="text-foreground">{formatDate(order.created_at)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TrackOrder;
