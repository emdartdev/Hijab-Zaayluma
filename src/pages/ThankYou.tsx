 import { useEffect } from 'react';
 import { useLocation, useNavigate, Link } from 'react-router-dom';
 import { Button } from '@/components/ui/button';
 import { CheckCircle, Package, Home, Search } from 'lucide-react';
 import Navbar from '@/components/landing/Navbar';
 import Footer from '@/components/landing/Footer';
 
 interface OrderDetails {
   orderNumber: string;
   customerName: string;
   totalPrice: number;
   colorName: string;
   sizeName: string;
 }
 
 const ThankYou = () => {
   const location = useLocation();
   const navigate = useNavigate();
   const orderDetails = location.state as OrderDetails | null;
 
   useEffect(() => {
     // Redirect to home if accessed directly without order details
     if (!orderDetails) {
       navigate('/', { replace: true });
     }
   }, [orderDetails, navigate]);
 
   if (!orderDetails) {
     return null;
   }
 
   return (
     <div className="min-h-screen flex flex-col bg-background">
       <Navbar />
       
       <main className="flex-1 flex items-center justify-center py-16 px-4">
         <div className="max-w-lg w-full text-center">
           {/* Success Icon */}
           <div className="mb-6">
             <div className="w-20 h-20 mx-auto bg-trust/10 rounded-full flex items-center justify-center">
               <CheckCircle className="w-12 h-12 text-trust" />
             </div>
           </div>
 
           {/* Thank You Message */}
           <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
             ধন্যবাদ, {orderDetails.customerName}! 🎉
           </h1>
           <p className="text-muted-foreground mb-8">
             আপনার অর্ডার সফলভাবে সম্পন্ন হয়েছে
           </p>
 
           {/* Order Details Card */}
           <div className="bg-card rounded-2xl p-6 shadow-card mb-8 text-left">
             <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
               <Package className="w-5 h-5 text-primary" />
               <span className="font-semibold text-foreground">অর্ডার বিবরণ</span>
             </div>
             
             <div className="space-y-3">
               <div className="flex justify-between">
                 <span className="text-muted-foreground">অর্ডার আইডি</span>
                 <span className="font-mono font-semibold text-primary">{orderDetails.orderNumber}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-muted-foreground">প্রোডাক্ট</span>
                 <span className="text-foreground">{orderDetails.colorName}, {orderDetails.sizeName}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-muted-foreground">মোট মূল্য</span>
                 <span className="font-semibold text-foreground">৳{orderDetails.totalPrice}</span>
               </div>
             </div>
           </div>
 
           {/* Info Box */}
           <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8 text-left">
             <p className="text-sm text-foreground">
               📞 আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব অর্ডার কনফার্ম করতে। অর্ডার ট্র্যাক করতে আপনার অর্ডার আইডি সংরক্ষণ করুন।
             </p>
           </div>
 
           {/* Action Buttons */}
           <div className="flex flex-col sm:flex-row gap-3">
             <Button asChild variant="outline" className="flex-1 gap-2">
               <Link to="/track-order">
                 <Search className="w-4 h-4" />
                 অর্ডার ট্র্যাক করুন
               </Link>
             </Button>
             <Button asChild variant="hero" className="flex-1 gap-2">
               <Link to="/">
                 <Home className="w-4 h-4" />
                 হোমে ফিরুন
               </Link>
             </Button>
           </div>
         </div>
       </main>
 
       <Footer />
     </div>
   );
 };
 
 export default ThankYou;