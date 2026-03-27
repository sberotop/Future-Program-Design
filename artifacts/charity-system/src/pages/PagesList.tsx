import { useState } from "react";
import { useGetPages, useCreatePage, PageType } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { FORMAT_CURRENCY, PAGE_TYPE_ARABIC } from "@/lib/constants";
import { Plus, Search, Building2, Phone, MessageSquare, ExternalLink, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function PagesList() {
  const { data: pages, isLoading } = useGetPages();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredPages = pages?.filter(p => p.name.includes(search) || p.whatsappNumber?.includes(search));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-4 rounded-2xl border border-border/50 shadow-sm">
          <div className="flex flex-1 items-center gap-2 w-full max-w-md bg-muted/50 px-4 py-2.5 rounded-xl border border-border/50 focus-within:border-primary transition-all">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="البحث عن صفحة أو جمعية..." 
              className="bg-transparent border-none outline-none w-full text-sm"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-secondary-foreground px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-secondary/25 transition-all w-full sm:w-auto justify-center"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة شريك جديد</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPages?.map(page => (
              <div key={page.id} className="bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 overflow-hidden group">
                <div className="p-6 border-b border-border/50 bg-gradient-to-br from-background to-muted/30">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-foreground">{page.name}</h3>
                        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                          {PAGE_TYPE_ARABIC[page.type]}
                        </span>
                      </div>
                    </div>
                    <button className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="space-y-2 mt-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span dir="ltr">{page.phone || 'لا يوجد'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MessageSquare className="w-4 h-4 text-emerald-500" />
                      <span dir="ltr">{page.whatsappNumber || 'لا يوجد'}</span>
                      {page.autoSendEnabled && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded-sm mr-auto font-bold">تلقائي</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-muted/10 grid grid-cols-2 gap-4 divide-x divide-x-reverse divide-border/50 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">الرصيد المتبقي</p>
                    <p className={`font-bold text-lg ${page.balance < 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                      {FORMAT_CURRENCY(page.balance)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">إجمالي الدخل</p>
                    <p className="font-bold text-lg text-foreground">
                      {FORMAT_CURRENCY(page.totalIncome)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isCreateModalOpen && <CreatePageModal onClose={() => setIsCreateModalOpen(false)} />}
    </AppLayout>
  );
}

function CreatePageModal({ onClose }: { onClose: () => void }) {
  const createPage = useCreatePage();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    type: PageType.page,
    phone: "",
    whatsappNumber: "",
    autoSendEnabled: false,
    whatsappTemplate: "",
    notes: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPage.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/pages'] });
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4">
        <div className="flex justify-between items-center p-6 border-b border-border bg-muted/30">
          <h2 className="text-xl font-display font-bold">إضافة شريك/صفحة جديدة</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">اسم الصفحة / الشريك *</label>
            <input required type="text" className="w-full px-4 py-3 rounded-xl border bg-background"
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">النوع *</label>
              <select className="w-full px-4 py-3 rounded-xl border bg-background"
                value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
                {Object.entries(PAGE_TYPE_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">رقم الهاتف</label>
              <input type="text" dir="ltr" className="w-full px-4 py-3 rounded-xl border bg-background text-left"
                value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">رقم الواتساب (للتواصل التلقائي)</label>
            <input type="text" dir="ltr" placeholder="+2010..." className="w-full px-4 py-3 rounded-xl border bg-background text-left"
              value={formData.whatsappNumber} onChange={e => setFormData({...formData, whatsappNumber: e.target.value})} />
          </div>

          <label className="flex items-center gap-3 p-4 border rounded-xl bg-muted/20 cursor-pointer">
            <input type="checkbox" className="w-5 h-5 rounded border-primary text-primary focus:ring-primary"
              checked={formData.autoSendEnabled} onChange={e => setFormData({...formData, autoSendEnabled: e.target.checked})} />
            <div>
              <p className="font-semibold">تفعيل إرسال الواتساب التلقائي</p>
              <p className="text-xs text-muted-foreground">سيتم إرسال رسالة آلية عند اكتمال الطلب</p>
            </div>
          </label>

          {formData.autoSendEnabled && (
            <div className="space-y-2 animate-in slide-in-from-top-2">
              <label className="text-sm font-semibold">قالب الرسالة</label>
              <textarea rows={3} placeholder="مرحباً [client_name]، تم تنفيذ طلبك..." className="w-full px-4 py-3 rounded-xl border bg-background resize-none"
                value={formData.whatsappTemplate} onChange={e => setFormData({...formData, whatsappTemplate: e.target.value})}></textarea>
            </div>
          )}
          
          <div className="mt-8 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl bg-muted font-medium">إلغاء</button>
            <button type="submit" disabled={createPage.isPending} className="px-8 py-2.5 rounded-xl text-white bg-primary font-bold shadow-lg shadow-primary/20">
              حفظ الصفحة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
