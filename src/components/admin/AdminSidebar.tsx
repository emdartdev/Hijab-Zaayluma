import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Ticket,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  requiredRole?: 'super_admin' | 'admin' | 'moderator';
}

const navItems: NavItem[] = [
  { label: 'ড্যাশবোর্ড', icon: LayoutDashboard, href: '/admin/dashboard' },
  { label: 'প্রোডাক্ট', icon: Package, href: '/admin/products', requiredRole: 'admin' },
  { label: 'অর্ডার', icon: ShoppingBag, href: '/admin/orders' },
  { label: 'কুপন', icon: Ticket, href: '/admin/coupons', requiredRole: 'admin' },
  { label: 'কন্টেন্ট', icon: FileText, href: '/admin/content', requiredRole: 'admin' },
  { label: 'ইউজার ম্যানেজমেন্ট', icon: Users, href: '/admin/users', requiredRole: 'super_admin' },
  { label: 'সেটিংস', icon: Settings, href: '/admin/settings' },
];

const AdminSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { signOut, isSuperAdmin, isAdminOrAbove, roles, user } = useAuth();

  const canAccessItem = (item: NavItem) => {
    if (!item.requiredRole) return true;
    if (item.requiredRole === 'super_admin') return isSuperAdmin;
    if (item.requiredRole === 'admin') return isAdminOrAbove;
    return true;
  };

  const getRoleBadge = () => {
    if (roles.includes('super_admin')) return 'সুপার অ্যাডমিন';
    if (roles.includes('admin')) return 'অ্যাডমিন';
    if (roles.includes('moderator')) return 'মডারেটর';
    return '';
  };

  return (
    <aside
      className={cn(
        'bg-card border-r border-border h-screen sticky top-0 flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <span className="font-semibold text-foreground">অ্যাডমিন প্যানেল</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="shrink-0"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* User Info */}
      {!collapsed && user && (
        <div className="p-4 border-b border-border">
          <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
            {getRoleBadge()}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-2 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.filter(canAccessItem).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-2 border-t border-border">
        <Button
          variant="ghost"
          className={cn(
            'w-full text-muted-foreground hover:text-destructive hover:bg-destructive/10',
            collapsed ? 'justify-center' : 'justify-start gap-3'
          )}
          onClick={signOut}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>লগআউট</span>}
        </Button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
