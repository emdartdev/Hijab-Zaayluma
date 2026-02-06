import { Link } from 'react-router-dom';
import { Settings, Heart, Phone, MapPin, Loader2 } from 'lucide-react';
import { useContentSection, getMetadata } from '@/hooks/useContent';
import logo from '@/assets/logo.png';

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
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt="ZaaYuma" className="h-10 w-auto brightness-0 invert" />
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              {brandDescription}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">দ্রুত লিংক</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="hover:text-primary transition-colors">{link.label}</a>
                </li>
              ))}
              <li>
                <Link to="/track-order" className="hover:text-primary transition-colors">অর্ডার ট্র্যাক করুন</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">যোগাযোগ</h4>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              {phoneNumbers.map((phone, index) => (
                <li key={index} className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary" />
                  <span>{phone}</span>
                </li>
              ))}
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-primary-foreground/60 flex items-center gap-1">
            © {currentYear} {brandName}। সর্বস্বত্ব সংরক্ষিত। 
            <Heart className="w-4 h-4 text-primary inline" /> দিয়ে তৈরি
          </p>
          
          {/* Admin Access */}
          <Link to="/admin" className="text-primary-foreground/40 hover:text-primary transition-colors p-2" title="Admin Dashboard">
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </footer>;
};
export default Footer;