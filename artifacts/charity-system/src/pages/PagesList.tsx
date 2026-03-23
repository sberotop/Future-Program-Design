import { useState } from "react";
import {
  useGetPages,
  useCreatePage,
  useGetTransactions,
  useCreateTransaction,
  PageType,
  TransactionType,
  type Page,
  type Transaction,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  FORMAT_CURRENCY,
  PAGE_TYPE_ARABIC,
  TRANSACTION_TYPE_ARABIC,
  TRANSACTION_TYPE_COLORS,
  TRANSACTION_IS_DEBIT,
} from "@/lib/constants";
import {
  Plus, Search, Building2, Phone, MessageSquare, X,
  ArrowUpCircle, ArrowDownCircle, TrendingUp, TrendingDown,
  Wallet, ChevronLeft, CheckCircle2, AlertCircle,
  Calendar, FileText, User, AlignLeft,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function PagesList() {
  const { data: pages, isLoading } = useGetPages();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [search, setSearch] = useState("");

  const filteredPages = pages?.filter(
    (p) => p.name.includes(search) || p.whatsappNumber?.includes(search)
  );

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
              onChange={(e) => setSearch(e.target.value)}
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
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPages?.map((page) => (
              <div
                key={page.id}
                onClick={() => setSelectedPage(page)}
                className="bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 overflow-hidden group cursor-pointer"
              >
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
                    <div className="flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>عرض</span>
                      <ChevronLeft className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span dir="ltr">{page.phone || "لا يوجد"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MessageSquare className="w-4 h-4 text-emerald-500" />
                      <span dir="ltr">{page.whatsappNumber || "لا يوجد"}</span>
                      {page.autoSendEnabled && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded-sm mr-auto font-bold">
                          تلقائي
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-muted/10 grid grid-cols-2 gap-4 divide-x divide-x-reverse divide-border/50 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">الرصيد المتبقي</p>
                    <p className={`font-bold text-lg ${page.balance < 0 ? "text-destructive" : "text-emerald-600"}`}>
                      {FORMAT_CURRENCY(page.balance)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">إجمالي الدخل</p>
                    <p className="font-bold text-lg text-foreground">{FORMAT_CURRENCY(page.totalIncome)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isCreateModalOpen && <CreatePageModal onClose={() => setIsCreateModalOpen(false)} />}
      {selectedPage && <PageDetailModal page={selectedPage} onClose={() => setSelectedPage(null)} />}
    </AppLayout>
  );
}

/* ─── Page Detail Modal ─── */
function PageDetailModal({ page, onClose }: { page: Page; onClose: () => void }) {
  const { data: transactions, isLoading } = useGetTransactions({ pageId: page.id });
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);

  const income = transactions?.filter((t) => !TRANSACTION_IS_DEBIT[t.type]).reduce((s, t) => s + Number(t.amount), 0) ?? 0;
  const expenses = transactions?.filter((t) => TRANSACTION_IS_DEBIT[t.type]).reduce((s, t) => s + Number(t.amount), 0) ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in" dir="rtl">
      <div className="bg-card w-full sm:max-w-2xl h-[90vh] sm:h-auto sm:max-h-[85vh] rounded-t-3xl sm:rounded-2xl flex flex-col shadow-2xl border border-border animate-in slide-in-from-bottom-4 sm:zoom-in-95 overflow-hidden">

        {/* Header */}
        <div className="flex-shrink-0 bg-gradient-to-l from-primary/90 to-primary text-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{page.name}</h2>
                <span className="text-xs text-white/70">{PAGE_TYPE_ARABIC[page.type]}</span>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-white/70 mb-1 text-xs">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>إجمالي الإيداعات</span>
              </div>
              <p className="font-bold text-sm text-emerald-300">{FORMAT_CURRENCY(income)}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-white/70 mb-1 text-xs">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>إجمالي المصروفات</span>
              </div>
              <p className="font-bold text-sm text-rose-300">{FORMAT_CURRENCY(expenses)}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-white/70 mb-1 text-xs">
                <Wallet className="w-3.5 h-3.5" />
                <span>الرصيد الحالي</span>
              </div>
              <p className={`font-bold text-sm ${page.balance < 0 ? "text-red-300" : "text-white"}`}>
                {FORMAT_CURRENCY(page.balance)}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">الحركات المالية</h3>
            <button
              onClick={() => setIsAddTxOpen(true)}
              className="flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              إضافة حركة
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-primary"></div>
            </div>
          ) : !transactions?.length ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
              <FileText className="w-12 h-12 opacity-20" />
              <p className="text-sm">لا توجد حركات مالية مسجلة لهذه الصفحة</p>
              <button
                onClick={() => setIsAddTxOpen(true)}
                className="mt-1 text-sm text-primary hover:underline"
              >
                أضف أول حركة
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </div>
      </div>

      {isAddTxOpen && (
        <AddTransactionModal
          pageId={page.id}
          pageName={page.name}
          onClose={() => setIsAddTxOpen(false)}
        />
      )}
    </div>
  );
}

function TransactionRow({ tx }: { tx: Transaction }) {
  const isDebit = TRANSACTION_IS_DEBIT[tx.type];
  const colorClass = TRANSACTION_TYPE_COLORS[tx.type];
  const date = tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" }) : "";

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors border border-border/30">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isDebit ? "bg-rose-100" : "bg-emerald-100"}`}>
        {isDebit ? (
          <ArrowDownCircle className="w-5 h-5 text-rose-600" />
        ) : (
          <ArrowUpCircle className="w-5 h-5 text-emerald-600" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border ${colorClass}`}>
            {TRANSACTION_TYPE_ARABIC[tx.type]}
          </span>
          {(tx as any).paidTo && (
            <span className="text-xs text-muted-foreground truncate">إلى: {(tx as any).paidTo}</span>
          )}
        </div>
        {tx.description && (
          <p className="text-xs text-muted-foreground truncate">{tx.description}</p>
        )}
        <p className="text-[11px] text-muted-foreground/70 mt-0.5">{date}</p>
      </div>
      <div className={`font-bold text-sm flex-shrink-0 ${isDebit ? "text-rose-600" : "text-emerald-600"}`}>
        {isDebit ? "-" : "+"}{FORMAT_CURRENCY(tx.amount)}
      </div>
    </div>
  );
}

/* ─── Add Transaction Modal ─── */
function AddTransactionModal({
  pageId,
  pageName,
  onClose,
}: {
  pageId: number;
  pageName: string;
  onClose: () => void;
}) {
  const createTransaction = useCreateTransaction();
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    type: TransactionType.income,
    amount: "",
    paidTo: "",
    description: "",
  });

  const isDebit = TRANSACTION_IS_DEBIT[form.type];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;
    createTransaction.mutate(
      {
        data: {
          pageId,
          type: form.type,
          amount: form.amount,
          paidTo: form.paidTo || undefined,
          description: form.description || undefined,
        } as any,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
          queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
          setSuccess(true);
          setTimeout(onClose, 1200);
        },
      }
    );
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl border border-border animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-5 border-b border-border/50 bg-muted/30">
          <div>
            <h2 className="text-lg font-bold">إضافة حركة مالية</h2>
            <p className="text-xs text-muted-foreground">{pageName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <CheckCircle2 className="w-14 h-14 text-green-500" />
            <p className="font-bold text-green-700 text-lg">تم التسجيل بنجاح!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Type selector */}
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-primary" />
                نوع الحركة
              </label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(TRANSACTION_TYPE_ARABIC).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm({ ...form, type: key as TransactionType })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                      form.type === key
                        ? `${TRANSACTION_TYPE_COLORS[key as TransactionType]} border-current scale-105 shadow-sm`
                        : "bg-muted/50 text-muted-foreground border-border/50 hover:bg-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-primary" />
                المبلغ (جنيه)
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  className={`${inputClass} pl-16`}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
                <span className={`absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold px-2 py-0.5 rounded-md ${isDebit ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-700"}`}>
                  {isDebit ? "خصم" : "إضافة"}
                </span>
              </div>
            </div>

            {/* paidTo — show for expense / salary / loan types */}
            {isDebit && (
              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-1.5">
                  <User className="w-4 h-4 text-primary" />
                  مدفوع لـ (اختياري)
                </label>
                <input
                  type="text"
                  placeholder="اسم الموظف أو الجهة المستفيدة"
                  className={inputClass}
                  value={form.paidTo}
                  onChange={(e) => setForm({ ...form, paidTo: e.target.value })}
                />
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <AlignLeft className="w-4 h-4 text-primary" />
                الوصف / الملاحظات (اختياري)
              </label>
              <textarea
                rows={2}
                placeholder="تفاصيل إضافية عن الحركة..."
                className={`${inputClass} resize-none`}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-muted hover:bg-muted/80 font-medium text-sm transition-colors"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={createTransaction.isPending || !form.amount}
                className={`flex-1 py-2.5 rounded-xl text-white font-bold shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm ${
                  isDebit ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {createTransaction.isPending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : isDebit ? (
                  <ArrowDownCircle className="w-4 h-4" />
                ) : (
                  <ArrowUpCircle className="w-4 h-4" />
                )}
                {isDebit ? "تسجيل مصروف" : "تسجيل إيداع"}
              </button>
            </div>

            {createTransaction.isError && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>حدث خطأ، تأكد من البيانات وحاول مجددًا</span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

/* ─── Create Page Modal ─── */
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
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPage.mutate(
      { data: formData },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
          onClose();
        },
      }
    );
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
            <input
              required
              type="text"
              className="w-full px-4 py-3 rounded-xl border bg-background"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">النوع *</label>
              <select
                className="w-full px-4 py-3 rounded-xl border bg-background"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              >
                {Object.entries(PAGE_TYPE_ARABIC).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">رقم الهاتف</label>
              <input
                type="text"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl border bg-background text-left"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">رقم الواتساب (للتواصل التلقائي)</label>
            <input
              type="text"
              dir="ltr"
              placeholder="+2010..."
              className="w-full px-4 py-3 rounded-xl border bg-background text-left"
              value={formData.whatsappNumber}
              onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
            />
          </div>

          <label className="flex items-center gap-3 p-4 border rounded-xl bg-muted/20 cursor-pointer">
            <input
              type="checkbox"
              className="w-5 h-5 rounded border-primary text-primary focus:ring-primary"
              checked={formData.autoSendEnabled}
              onChange={(e) => setFormData({ ...formData, autoSendEnabled: e.target.checked })}
            />
            <div>
              <p className="font-semibold">تفعيل إرسال الواتساب التلقائي</p>
              <p className="text-xs text-muted-foreground">سيتم إرسال رسالة آلية عند اكتمال الطلب</p>
            </div>
          </label>

          {formData.autoSendEnabled && (
            <div className="space-y-2 animate-in slide-in-from-top-2">
              <label className="text-sm font-semibold">قالب الرسالة</label>
              <textarea
                rows={3}
                placeholder="مرحباً [client_name]، تم تنفيذ طلبك..."
                className="w-full px-4 py-3 rounded-xl border bg-background resize-none"
                value={formData.whatsappTemplate}
                onChange={(e) => setFormData({ ...formData, whatsappTemplate: e.target.value })}
              ></textarea>
            </div>
          )}

          <div className="mt-8 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl bg-muted font-medium">
              إلغاء
            </button>
            <button
              type="submit"
              disabled={createPage.isPending}
              className="px-8 py-2.5 rounded-xl text-white bg-primary font-bold shadow-lg shadow-primary/20"
            >
              حفظ الصفحة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
