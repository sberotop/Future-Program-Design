import { useState } from "react";
import { useGetOrders, useCreateOrder, useUpdateOrderStatus, OrderStatus, OrderServiceType, OrderAnimalType, OrderPaymentMethod } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { FORMAT_CURRENCY, STATUS_ARABIC, STATUS_COLORS, SERVICE_TYPE_ARABIC, ANIMAL_TYPE_ARABIC, PAYMENT_METHOD_ARABIC } from "@/lib/constants";
import { Plus, Search, Filter, Video, FileImage, MoreVertical, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Orders() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const { data: orders, isLoading } = useGetOrders(statusFilter ? { status: statusFilter } : {});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-4 rounded-2xl border border-border/50 shadow-sm">
          <div className="flex flex-1 items-center gap-2 w-full max-w-md bg-muted/50 px-4 py-2.5 rounded-xl border border-border/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="البحث برقم الطلب أو اسم العميل..." 
              className="bg-transparent border-none outline-none w-full text-sm placeholder:text-muted-foreground"
            />
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative">
              <select 
                className="appearance-none bg-muted/50 border border-border/50 rounded-xl px-4 py-2.5 pr-10 text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">جميع الحالات</option>
                {Object.entries(STATUS_ARABIC).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <Filter className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all w-full sm:w-auto justify-center"
            >
              <Plus className="w-5 h-5" />
              <span>طلب جديد</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="overflow-x-auto min-h-[400px]">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <table className="w-full text-sm text-right">
                <thead className="bg-muted/40 text-muted-foreground font-semibold border-b border-border/50">
                  <tr>
                    <th className="px-6 py-4">رقم الطلب</th>
                    <th className="px-6 py-4">العميل</th>
                    <th className="px-6 py-4">التفاصيل</th>
                    <th className="px-6 py-4">الدولة</th>
                    <th className="px-6 py-4">المبلغ</th>
                    <th className="px-6 py-4">الحالة</th>
                    <th className="px-6 py-4">المرفقات</th>
                    <th className="px-6 py-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {orders?.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4 font-bold text-primary">#{order.orderNumber}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold">{order.clientName}</div>
                        <div className="text-xs text-muted-foreground mt-1">{order.clientPhone || 'لا يوجد رقم'}</div>
                        <div className="text-xs text-secondary mt-0.5">{order.pageName}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-800 w-fit">
                            {SERVICE_TYPE_ARABIC[order.serviceType]}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ANIMAL_TYPE_ARABIC[order.animalType]}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{order.country}</td>
                      <td className="px-6 py-4 font-bold">{FORMAT_CURRENCY(order.amount)}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} orderId={order.id} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            className={`p-1.5 rounded-md transition-colors ${order.designUrl ? 'bg-secondary/20 text-secondary hover:bg-secondary/30' : 'bg-muted text-muted-foreground hover:bg-muted-foreground/20'}`}
                            title={order.designUrl ? "عرض التصميم" : "رفع تصميم"}
                          >
                            <FileImage className="w-4 h-4" />
                          </button>
                          <button 
                            className={`p-1.5 rounded-md transition-colors ${order.videoUrl ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-muted text-muted-foreground hover:bg-muted-foreground/20'}`}
                            title={order.videoUrl ? "عرض الفيديو" : "رفع فيديو"}
                          >
                            <Video className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {orders?.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                        <div className="flex flex-col items-center justify-center">
                          <ShoppingCart className="w-12 h-12 mb-3 text-muted-foreground/50" />
                          <p>لا توجد طلبات مطابقة للبحث</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {isCreateModalOpen && <CreateOrderModal onClose={() => setIsCreateModalOpen(false)} />}
    </AppLayout>
  );
}

function StatusBadge({ status, orderId }: { status: OrderStatus, orderId: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const updateStatus = useUpdateOrderStatus();
  const queryClient = useQueryClient();

  const handleUpdate = (newStatus: OrderStatus) => {
    updateStatus.mutate({ id: orderId, data: { status: newStatus } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
        setIsOpen(false);
      }
    });
  };

  return (
    <div className="relative inline-block text-right">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border transition-all hover:shadow-sm ${STATUS_COLORS[status]}`}
      >
        {STATUS_ARABIC[status]}
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute top-full mt-1 right-0 w-40 bg-card border border-border shadow-xl rounded-xl z-20 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-200">
            {Object.entries(STATUS_ARABIC).map(([key, label]) => (
              <button
                key={key}
                onClick={() => handleUpdate(key as OrderStatus)}
                className={`w-full text-right px-4 py-2 text-sm hover:bg-muted transition-colors ${status === key ? 'font-bold text-primary bg-primary/5' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const createOrder = useCreateOrder();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    clientName: "",
    clientPhone: "",
    serviceType: OrderServiceType.aqeeqa,
    animalType: OrderAnimalType.sheep,
    country: "تنزانيا",
    amount: "",
    paymentMethod: OrderPaymentMethod.cash,
    notes: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder.mutate({
      data: {
        ...formData,
        amount: Number(formData.amount)
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden border border-border animate-in zoom-in-95 duration-300 slide-in-from-bottom-4">
        <div className="flex justify-between items-center p-6 border-b border-border/50 bg-muted/30">
          <h2 className="text-xl font-display font-bold">إضافة طلب جديد</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">اسم العميل *</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.clientName}
                onChange={e => setFormData({...formData, clientName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">رقم الهاتف</label>
              <input 
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-left"
                dir="ltr"
                value={formData.clientPhone}
                onChange={e => setFormData({...formData, clientPhone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">نوع الخدمة *</label>
              <select 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.serviceType}
                onChange={e => setFormData({...formData, serviceType: e.target.value as any})}
              >
                {Object.entries(SERVICE_TYPE_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">الذبيحة *</label>
              <select 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.animalType}
                onChange={e => setFormData({...formData, animalType: e.target.value as any})}
              >
                {Object.entries(ANIMAL_TYPE_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">المبلغ المدفوع *</label>
              <input 
                required
                type="number" 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">طريقة الدفع *</label>
              <select 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.paymentMethod}
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as any})}
              >
                {Object.entries(PAYMENT_METHOD_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-foreground">دولة التنفيذ *</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.country}
                onChange={e => setFormData({...formData, country: e.target.value})}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-foreground">ملاحظات</label>
              <textarea 
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
              ></textarea>
            </div>
          </div>
          
          <div className="mt-8 flex items-center justify-end gap-3 pt-6 border-t border-border/50">
            <button 
              type="button" 
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-foreground bg-muted hover:bg-muted/80 font-medium transition-colors"
            >
              إلغاء
            </button>
            <button 
              type="submit"
              disabled={createOrder.isPending}
              className="px-8 py-2.5 rounded-xl text-white bg-primary hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {createOrder.isPending ? 'جاري الحفظ...' : 'حفظ الطلب'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
