import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Shield, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const SuperAdminSetup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-super-admin', {
        body: { email, password, adminKey, fullName },
      });

      if (error) {
        toast.error('সুপার অ্যাডমিন তৈরি ব্যর্থ', {
          description: error.message,
        });
        return;
      }

      if (data.error) {
        toast.error('সুপার অ্যাডমিন তৈরি ব্যর্থ', {
          description: data.error,
        });
        return;
      }

      toast.success('সুপার অ্যাডমিন সফলভাবে তৈরি হয়েছে', {
        description: 'এখন লগইন করুন',
      });
      navigate('/admin/login');
    } catch (err) {
      toast.error('একটি ত্রুটি হয়েছে');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">সুপার অ্যাডমিন সেটআপ</h1>
          <p className="text-muted-foreground text-sm">প্রথম সুপার অ্যাডমিন একাউন্ট তৈরি করুন</p>
        </div>

        <div className="bg-accent/50 rounded-lg p-4 mb-6 flex gap-3">
          <AlertCircle className="w-5 h-5 text-accent-foreground shrink-0 mt-0.5" />
          <p className="text-sm text-accent-foreground">
            শুধুমাত্র ২টি সুপার অ্যাডমিন একাউন্ট তৈরি করা যাবে। সুপার অ্যাডমিন কী প্রয়োজন।
          </p>
        </div>

        <form onSubmit={handleSetup} className="bg-card rounded-2xl p-6 shadow-card">
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName">পুরো নাম</Label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="আপনার নাম"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="email">ইমেইল</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="password">পাসওয়ার্ড (নতুন)</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="শক্তিশালী পাসওয়ার্ড দিন"
                  required
                  minLength={8}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="adminKey">সুপার অ্যাডমিন কী</Label>
              <div className="relative">
                <Input
                  id="adminKey"
                  type={showAdminKey ? 'text' : 'password'}
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="প্রদত্ত সুপার অ্যাডমিন কী"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowAdminKey(!showAdminKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showAdminKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                এই কী আপনাকে আগে থেকে দেওয়া হয়েছে
              </p>
            </div>

            <Button type="submit" variant="default" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  তৈরি হচ্ছে...
                </>
              ) : (
                'সুপার অ্যাডমিন তৈরি করুন'
              )}
            </Button>
          </div>
        </form>

        <div className="text-center mt-4 space-y-2">
          <Link to="/admin/login" className="text-primary hover:underline text-sm block">
            ইতিমধ্যে একাউন্ট আছে? লগইন করুন
          </Link>
          <Link to="/" className="text-muted-foreground hover:text-primary text-sm block">
            ← হোমে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminSetup;
