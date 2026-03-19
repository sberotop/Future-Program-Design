import { useState } from "react";
import { useGetTransactions, useCreateTransaction, TransactionType, useGetPages } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { FORMAT_CURRENCY, TRANSACTION_TYPE_ARABIC } from "@/lib/constants";
import { Plus, ArrowDownRight, ArrowUpRight, Wallet, History, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Accounts() {
  const { data: transactions, isLoading } = useGetTransactions();
  const { data: pages } = useGetPages();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const totalBalance = pages?.reduce((sum, p) => sum + p.balance, 0) || 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Treasury Summary */}
        <div className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
            <Wallet className="w-64 h-64" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-white/80 text-lg mb-2 font-medium">الرصيد الإجمالي للخزنة</p>
              <h2 className="text-5xl font-display font-bold tracking-tight">{FORMAT_CURRENCY(totalBalance)}</h2>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-white text-primary px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-white/90 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>إضافة معاملة</span>
            </button>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="p-6 border-b border-border/50 flex items-center gap-3 bg-muted/20">
            <History className="w-6 h-6 text-primary" />
            <h3 className="font-display font-bold text-lg">سجل المعاملات</h3>
          </div>
          
          {isLoading ? (
            <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-muted/30 text-muted-foreground font-semibold">
                  <tr>
                    <th className="px-6 py-4">رقم الحركة</th>
                    <th className="px-6 py-4">النوع</th>
                    <th className="px-6 py-4">الصفحة/الشريك</th>
                    <th className="px-6 py-4">البيان</th>
                    <th className="px-6 py-4">المبلغ</th>
                    <th className="px-6 py-4">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {transactions?.map(tx => (
                    <tr key={tx.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs">TX-{tx.id.toString().padStart(5, '0')}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold ${
                          tx.type === 'income' ? 'bg-emerald-100 text-emerald-800' :
                          tx.type === 'expense' ? 'bg-rose-100 text-rose-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {tx.type === 'income' ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                          {TRANSACTION_TYPE_ARABIC[tx.type]}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium">{tx.pageName || '-'}</td>
                      <td className="px-6 py-4 text-muted-foreground">{tx.description || '-'}</td>
                      <td className={`px-6 py-4 font-bold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.type === 'income' ? '+' : '-'}{FORMAT_CURRENCY(tx.amount)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground" dir="ltr">
                        {new Date(tx.createdAt).toLocaleString('ar-EG')}
                      </td>
                    </tr>
                  ))}
                  {transactions?.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا توجد معاملات مسجلة</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && <CreateTransactionModal onClose={() => setIsModalOpen(false)} pages={pages || []} />}
    </AppLayout>
  );
}

function CreateTransactionModal({ onClose, pages }: { onClose: () => void, pages: any[] }) {
  const createTx = useCreateTransaction();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    type: TransactionType.income,
    amount: "",
    pageId: "",
    description: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTx.mutate({
      data: {
        ...formData,
        amount: Number(formData.amount),
        pageId: formData.pageId ? Number(formData.pageId) : undefined
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
        queryClient.invalidateQueries({ queryKey: ['/api/pages'] });
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="flex justify-between items-center p-6 border-b border-border bg-muted/30">
          <h2 className="text-xl font-display font-bold">تسجيل حركة مالية</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">نوع الحركة *</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(TRANSACTION_TYPE_ARABIC).map(([k, v]) => (
                <button
                  key={k} type="button"
                  onClick={() => setFormData({...formData, type: k as any})}
                  className={`py-2 rounded-xl text-sm font-bold border transition-all ${
                    formData.type === k ? 'bg-primary text-white border-primary shadow-md' : 'bg-background hover:bg-muted border-border'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold">المبلغ *</label>
            <div className="relative">
              <input required type="number" className="w-full px-4 py-3 rounded-xl border bg-background text-xl font-bold"
                value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">ج.م</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">الصفحة التابعة (اختياري)</label>
            <select className="w-full px-4 py-3 rounded-xl border bg-background"
              value={formData.pageId} onChange={e => setFormData({...formData, pageId: e.target.value})}>
              <option value="">بدون (خزنة عامة)</option>
              {pages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">البيان / ملاحظات</label>
            <textarea rows={2} className="w-full px-4 py-3 rounded-xl border bg-background resize-none"
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>
          
          <div className="mt-8 pt-4 border-t flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl bg-muted font-medium">إلغاء</button>
            <button type="submit" disabled={createTx.isPending} className="px-8 py-2.5 rounded-xl text-white bg-primary font-bold shadow-lg shadow-primary/20">
              تأكيد الحركة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
