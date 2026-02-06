import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Loader2, Shield, UserPlus, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: 'super_admin' | 'admin' | 'moderator';
  created_at: string;
}

interface UserWithRoles extends Profile {
  roles: UserRole[];
}

const roleLabels: Record<string, string> = {
  super_admin: 'সুপার অ্যাডমিন',
  admin: 'অ্যাডমিন',
  moderator: 'মডারেটর',
};

const Users = () => {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const { session, user } = useAuth();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Fetch all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch all roles
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      // Combine profiles with roles
      const usersWithRoles: UserWithRoles[] = (profiles || []).map((profile) => ({
        ...profile,
        roles: (roles || []).filter((r) => r.user_id === profile.id),
      }));

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('ইউজার লোড করতে সমস্যা হয়েছে');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !selectedRole) {
      toast.error('ইউজার এবং রোল সিলেক্ট করুন');
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke('assign-role', {
        body: {
          action: 'assign',
          targetUserId: selectedUser.id,
          role: selectedRole,
        },
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      toast.success('রোল অ্যাসাইন হয়েছে');
      setIsDialogOpen(false);
      setSelectedRole('');
      fetchUsers();
    } catch (error) {
      console.error('Error assigning role:', error);
      toast.error('রোল অ্যাসাইন করতে সমস্যা হয়েছে');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveRole = async (userId: string, role: string) => {
    if (!confirm(`আপনি কি নিশ্চিত এই ${roleLabels[role]} রোল সরাতে চান?`)) return;

    try {
      const { data, error } = await supabase.functions.invoke('assign-role', {
        body: {
          action: 'remove',
          targetUserId: userId,
          role: role,
        },
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      toast.success('রোল সরানো হয়েছে');
      fetchUsers();
    } catch (error) {
      console.error('Error removing role:', error);
      toast.error('রোল সরাতে সমস্যা হয়েছে');
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      u.email.toLowerCase().includes(query) ||
      u.full_name?.toLowerCase().includes(query)
    );
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-100 text-purple-800';
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      case 'moderator':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
        <h1 className="text-2xl font-bold text-foreground">ইউজার ম্যানেজমেন্ট</h1>
        <p className="text-muted-foreground">ইউজার রোল এবং পারমিশন পরিচালনা করুন</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ইমেইল বা নাম দিয়ে খুঁজুন..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            ইউজার লিস্ট ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">কোনো ইউজার পাওয়া যায়নি</p>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((userItem) => (
                <div
                  key={userItem.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30"
                >
                  <div>
                    <p className="font-medium text-foreground">{userItem.email}</p>
                    {userItem.full_name && (
                      <p className="text-sm text-muted-foreground">{userItem.full_name}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {userItem.roles.length === 0 ? (
                        <span className="text-xs text-muted-foreground">কোনো রোল নেই</span>
                      ) : (
                        userItem.roles.map((role) => (
                          <span
                            key={role.id}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(
                              role.role
                            )}`}
                          >
                            {roleLabels[role.role]}
                            {userItem.id !== user?.id && (
                              <button
                                onClick={() => handleRemoveRole(userItem.id, role.role)}
                                className="ml-1 hover:text-destructive"
                              >
                                ×
                              </button>
                            )}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedUser(userItem);
                      setIsDialogOpen(true);
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    রোল দিন
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Role Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>রোল অ্যাসাইন করুন</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 mt-4">
              <div>
                <Label>ইউজার</Label>
                <p className="text-foreground font-medium">{selectedUser.email}</p>
              </div>
              <div>
                <Label>রোল সিলেক্ট করুন</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger>
                    <SelectValue placeholder="রোল বেছে নিন" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="super_admin">সুপার অ্যাডমিন</SelectItem>
                    <SelectItem value="admin">অ্যাডমিন</SelectItem>
                    <SelectItem value="moderator">মডারেটর</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAssignRole} disabled={isSaving} className="w-full">
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                রোল অ্যাসাইন করুন
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Users;
