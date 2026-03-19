import { useState } from "react";
import { useGetUsers, useCreateUser, UserRole } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ROLE_ARABIC } from "@/lib/constants";
import { Plus, UserCog, ShieldCheck, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Users() {
  const { data: users, isLoading } = useGetUsers();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-6 rounded-2xl border border-border/50 shadow-sm">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <UserCog className="w-6 h-6 text-primary" />
              إدارة المستخدمين
            </h1>
            <p className="text-muted-foreground text-sm mt-1">التحكم في صلاحيات الدخول وموظفي النظام</p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>مستخدم جديد</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
             <div className="col-span-full flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
          ) : (
            users?.map(user => (
              <div key={user.id} className="bg-card rounded-2xl border border-border/50 shadow-sm p-6 hover:shadow-md transition-all relative overflow-hidden">
                {!user.isActive && <div className="absolute top-4 left-4 bg-destructive/10 text-destructive text-xs font-bold px-2 py-1 rounded-md">موقوف</div>}
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-xl font-bold text-primary">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{user.name}</h3>
                    <p className="text-sm text-muted-foreground" dir="ltr">@{user.username}</p>
                  </div>
                </div>
                
                <div className="bg-muted/30 rounded-xl p-4 flex items-center gap-3">
                  <ShieldCheck className={`w-5 h-5 ${user.role === 'admin' ? 'text-secondary' : 'text-primary'}`} />
                  <div>
                    <p className="text-xs text-muted-foreground">الصلاحية</p>
                    <p className="font-semibold text-sm">{ROLE_ARABIC[user.role]}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isModalOpen && <CreateUserModal onClose={() => setIsModalOpen(false)} />}
    </AppLayout>
  );
}

function CreateUserModal({ onClose }: { onClose: () => void }) {
  const createUser = useCreateUser();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    role: UserRole.receptionist,
    isActive: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createUser.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="flex justify-between items-center p-6 border-b border-border bg-muted/30">
          <h2 className="text-xl font-display font-bold">إضافة مستخدم جديد</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">الاسم بالكامل *</label>
            <input required type="text" className="w-full px-4 py-3 rounded-xl border bg-background"
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold">اسم المستخدم (للدخول) *</label>
            <input required type="text" dir="ltr" className="w-full px-4 py-3 rounded-xl border bg-background text-left"
              value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">كلمة المرور *</label>
            <input required type="password" dir="ltr" className="w-full px-4 py-3 rounded-xl border bg-background text-left"
              value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">الصلاحية *</label>
            <select className="w-full px-4 py-3 rounded-xl border bg-background"
              value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as any})}>
              {Object.entries(ROLE_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          
          <div className="mt-8 pt-4 border-t flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl bg-muted font-medium">إلغاء</button>
            <button type="submit" disabled={createUser.isPending} className="px-8 py-2.5 rounded-xl text-white bg-primary font-bold shadow-lg shadow-primary/20">
              حفظ المستخدم
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
