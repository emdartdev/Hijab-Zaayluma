import { Link } from 'react-router-dom';
import { Settings, Heart, Phone, MapPin, Loader2 } from 'lucide-react';
import { useContentSection, getMetadata } from '@/hooks/useContent';
import logoFooter from '@/assets/logo-footer.png';

interface FooterMetadata {
  brand_name?: string;
  brand_description?: string;
  phone_numbers?: string[];
  address?: string;
  quick_links?: Array<{ label: string; href: string }>;
}

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { data: section, isLoading } = useContentSection('footer');
  const metadata = getMetadata<FooterMetadata>(section);

  const brandName = metadata?.brand_name || 'হিজাব হাউস';
  const brandDescription = metadata?.brand_description || 'প্রিমিয়াম কোয়ালিটির হিজাব যা আপনার স্টাইল ও কমফোর্ট দুটোই নিশ্চিত করে।';
  const phoneNumbers = metadata?.phone_numbers || ['+880 1873-936556', '+880 1647-516877'];
  const address = metadata?.address || 'ঢাকা, বাংলাদেশ';
  const quickLinks = metadata?.quick_links || [
    { label: 'হোম', href: '#hero' },
    { label: 'অর্ডার করুন', href: '#product' },
  ];

  if (isLoading) {
    return (
      <footer className="bg-foreground text-primary-foreground py-12">
        <div className="container mx-auto px-4 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      </footer>
    );
  }

  return <footer className="bg-foreground text-primary-foreground py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-12 text-center sm:text-left">
          {/* Brand */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <div className="flex items-center gap-2 mb-6">
              <img src={logoFooter} alt="ZaaYuma" className="h-10 w-auto" />
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed max-w-xs mx-auto sm:mx-0">
              {brandDescription}
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-center sm:items-start">
            <h4 className="font-bold text-lg mb-6 text-primary-foreground">দ্রুত লিংক</h4>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="hover:text-primary transition-all duration-300 flex items-center gap-2 justify-center sm:justify-start">
                    <span className="w-1 h-1 rounded-full bg-primary/40"></span>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/track-order" className="hover:text-primary transition-all duration-300 flex items-center gap-2 justify-center sm:justify-start">
                  <span className="w-1 h-1 rounded-full bg-primary/40"></span>
                  অর্ডার ট্র্যাক করুন
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="flex flex-col items-center sm:items-start sm:col-span-2 lg:col-span-1 mt-4 sm:mt-0">
            <h4 className="font-bold text-lg mb-6 text-primary-foreground">যোগাযোগ</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/70">
              {phoneNumbers.map((phone, index) => (
                <li key={index} className="flex items-center gap-3 justify-center sm:justify-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <span className="font-medium tracking-wide">{phone}</span>
                </li>
              ))}
              <li className="flex items-start gap-3 justify-center sm:justify-start">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <span className="max-w-[200px] leading-relaxed">{address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-primary-foreground/60 flex flex-wrap items-center justify-center gap-1 text-center">
            © {currentYear} {brandName}। সর্বস্বত্ব সংরক্ষিত। 
            <span className="flex items-center gap-1 mx-1">
              <Heart className="w-4 h-4 text-primary animate-pulse" /> দিয়ে তৈরি
            </span>
          </p>
          
          {/* Admin Access */}
          <Link 
            to="/admin" 
            className="text-primary-foreground/20 hover:text-primary transition-all duration-300 p-2 bg-primary-foreground/5 rounded-full hover:bg-primary/10" 
            title="Admin Dashboard"
          >
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </footer>;
};
export default Footer;