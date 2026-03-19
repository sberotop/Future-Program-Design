import { useState } from "react";
import {
  useGetOrders,
  useCreateOrder,
  useUpdateOrderStatus,
  useUploadDesign,
  useUploadVideo,
  useDeleteOrder,
  useGetPages,
  OrderStatus,
  OrderServiceType,
  OrderAnimalType,
  OrderPaymentMethod,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  FORMAT_CURRENCY,
  STATUS_ARABIC,
  STATUS_COLORS,
  SERVICE_TYPE_ARABIC,
  ANIMAL_TYPE_ARABIC,
  PAYMENT_METHOD_ARABIC,
} from "@/lib/constants";
import {
  Plus,
  Search,
  Filter,
  Video,
  FileImage,
  MoreVertical,
  X,
  ShoppingCart,
  Trash2,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const AFRICAN_COUNTRIES = [
  "السودان", "إثيوبيا", "كينيا", "تنزانيا", "أوغندا", "الصومال",
  "موريتانيا", "مالي", "النيجر", "تشاد", "السنغال", "غينيا",
  "سيراليون", "ليبيريا", "ساحل العاج", "غانا", "نيجيريا", "موزمبيق",
];

export default function Orders() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const { data: orders, isLoading } = useGetOrders(statusFilter ? { status: statusFilter } : {});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [uploadModal, setUploadModal] = useState<{ type: "design" | "video"; orderId: number; current?: string | null } | null>(null);
  const [menuOpen, setMenuOpen] = useState<number | null>(null);
  const deleteOrder = useDeleteOrder();
  const queryClient = useQueryClient();

  const filteredOrders = orders?.filter((o) => {
    if (!search) return true;
    return (
      o.clientName.toLowerCase().includes(search.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (o.pageName && o.pageName.toLowerCase().includes(search.toLowerCase()))
    );
  });

  const handleDelete = (id: number) => {
    if (!confirm("هل تريد حذف هذا الطلب نهائياً؟")) return;
    deleteOrder.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        setMenuOpen(null);
      },
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-4 rounded-2xl border border-border/50 shadow-sm">
          <div className="flex flex-1 items-center gap-2 w-full max-w-md bg-muted/50 px-4 py-2.5 rounded-xl border border-border/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              placeholder="البحث برقم الطلب أو اسم العميل..."
              className="bg-transparent border-none outline-none w-full text-sm placeholder:text-muted-foreground"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
                    <th className="px-6 py-4 text-center">التصميم / الفيديو</th>
                    <th className="px-6 py-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredOrders?.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4 font-bold text-primary">#{order.orderNumber}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold">{order.clientName}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{order.clientPhone || "—"}</div>
                        {order.pageName && (
                          <div className="text-xs font-medium text-emerald-600 mt-0.5">{order.pageName}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-800 w-fit">
                            {SERVICE_TYPE_ARABIC[order.serviceType]}
                          </span>
                          <span className="text-xs text-muted-foreground">{ANIMAL_TYPE_ARABIC[order.animalType]}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{order.country}</td>
                      <td className="px-6 py-4 font-bold">{FORMAT_CURRENCY(order.amount)}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status as OrderStatus} orderId={order.id} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* Design button */}
                          <button
                            onClick={() => setUploadModal({ type: "design", orderId: order.id, current: order.designUrl })}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              order.designUrl
                                ? "bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200"
                                : "bg-muted text-muted-foreground hover:bg-muted-foreground/20 border border-border/50"
                            }`}
                            title={order.designUrl ? "عرض / تعديل التصميم" : "رفع تصميم"}
                          >
                            {order.designUrl ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
                            <span>تصميم</span>
                          </button>
                          {/* Video button */}
                          <button
                            onClick={() => setUploadModal({ type: "video", orderId: order.id, current: order.videoUrl })}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              order.videoUrl
                                ? "bg-green-100 text-green-700 hover:bg-green-200 border border-green-200"
                                : "bg-muted text-muted-foreground hover:bg-muted-foreground/20 border border-border/50"
                            }`}
                            title={order.videoUrl ? "عرض / تعديل الفيديو" : "رفع فيديو"}
                          >
                            {order.videoUrl ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
                            <span>فيديو</span>
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="relative inline-block">
                          <button
                            onClick={() => setMenuOpen(menuOpen === order.id ? null : order.id)}
                            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>
                          {menuOpen === order.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
                              <div className="absolute left-0 top-full mt-1 w-36 bg-card border border-border shadow-xl rounded-xl z-20 overflow-hidden py-1">
                                <button
                                  onClick={() => handleDelete(order.id)}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  حذف الطلب
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders?.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center text-muted-foreground">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <ShoppingCart className="w-12 h-12 text-muted-foreground/40" />
                          <p className="text-base">لا توجد طلبات مطابقة</p>
                          <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="text-primary hover:underline text-sm font-medium"
                          >
                            إضافة طلب جديد
                          </button>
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
      {uploadModal && (
        <UploadModal
          type={uploadModal.type}
          orderId={uploadModal.orderId}
          currentUrl={uploadModal.current}
          onClose={() => setUploadModal(null)}
        />
      )}
    </AppLayout>
  );
}

/* ─── Status Badge with dropdown ─── */
function StatusBadge({ status, orderId }: { status: OrderStatus; orderId: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const updateStatus = useUpdateOrderStatus();
  const queryClient = useQueryClient();

  const handleUpdate = (newStatus: OrderStatus) => {
    updateStatus.mutate(
      { id: orderId, data: { status: newStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
          setIsOpen(false);
        },
      }
    );
  };

  return (
    <div className="relative inline-block text-right">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border transition-all hover:shadow-sm cursor-pointer ${STATUS_COLORS[status]}`}
      >
        {STATUS_ARABIC[status]}
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-1 right-0 w-44 bg-card border border-border shadow-xl rounded-xl z-20 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-150">
            {Object.entries(STATUS_ARABIC).map(([key, label]) => (
              <button
                key={key}
                onClick={() => handleUpdate(key as OrderStatus)}
                className={`w-full text-right px-4 py-2.5 text-sm hover:bg-muted transition-colors flex items-center gap-2 ${
                  status === key ? "font-bold text-primary bg-primary/5" : ""
                }`}
              >
                {status === key && <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Upload Design / Video Modal ─── */
function UploadModal({
  type,
  orderId,
  currentUrl,
  onClose,
}: {
  type: "design" | "video";
  orderId: number;
  currentUrl?: string | null;
  onClose: () => void;
}) {
  const [url, setUrl] = useState(currentUrl || "");
  const [success, setSuccess] = useState(false);
  const uploadDesign = useUploadDesign();
  const uploadVideo = useUploadVideo();
  const queryClient = useQueryClient();

  const isDesign = type === "design";
  const mutation = isDesign ? uploadDesign : uploadVideo;
  const title = isDesign ? "رفع رابط التصميم" : "رفع رابط الفيديو";
  const placeholder = isDesign
    ? "https://drive.google.com/... أو رابط التصميم"
    : "https://drive.google.com/... أو رابط الفيديو";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    mutation.mutate(
      { id: orderId, data: { url: url.trim() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
          setSuccess(true);
          setTimeout(onClose, 1200);
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-lg shadow-2xl border border-border animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-5 border-b border-border/50 bg-muted/30">
          <div className="flex items-center gap-3">
            {isDesign ? (
              <FileImage className="w-5 h-5 text-amber-600" />
            ) : (
              <Video className="w-5 h-5 text-primary" />
            )}
            <h2 className="text-lg font-bold">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
              <p className="font-semibold text-green-700">تم الحفظ بنجاح!</p>
            </div>
          ) : (
            <>
              {currentUrl && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-xl border border-border/50 text-sm">
                  <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">الرابط الحالي:</span>
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1 truncate"
                  >
                    <span className="truncate max-w-[180px]">{currentUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  {isDesign ? "رابط التصميم (Google Drive / أي رابط)" : "رابط الفيديو (Google Drive / YouTube / أي رابط)"}
                </label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  placeholder={placeholder}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-left text-sm"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {isDesign
                    ? "ارفع التصميم على Google Drive ثم انسخ الرابط هنا"
                    : "ارفع الفيديو على Google Drive أو YouTube ثم انسخ الرابط هنا"}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl text-foreground bg-muted hover:bg-muted/80 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={mutation.isPending || !url.trim()}
                  className="flex-1 py-2.5 rounded-xl text-white bg-primary hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {mutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      جاري الحفظ...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      حفظ الرابط
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

/* ─── Create Order Modal ─── */
function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const createOrder = useCreateOrder();
  const { data: pages } = useGetPages();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    clientName: "",
    clientPhone: "",
    pageId: "" as string | number,
    serviceType: OrderServiceType.aqeeqa,
    animalType: OrderAnimalType.sheep,
    country: "السودان",
    amount: "",
    paymentMethod: OrderPaymentMethod.cash,
    notes: "",
    bookingDate: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formData.clientName.trim()) {
      setError("اسم العميل مطلوب");
      return;
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      setError("يرجى إدخال المبلغ");
      return;
    }

    createOrder.mutate(
      {
        data: {
          clientName: formData.clientName.trim(),
          clientPhone: formData.clientPhone.trim() || undefined,
          pageId: formData.pageId ? Number(formData.pageId) : undefined,
          serviceType: formData.serviceType,
          animalType: formData.animalType,
          country: formData.country,
          amount: Number(formData.amount),
          paymentMethod: formData.paymentMethod,
          notes: formData.notes.trim() || undefined,
          bookingDate: formData.bookingDate || undefined,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
          queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
          onClose();
        },
        onError: (err: any) => {
          setError("حدث خطأ أثناء الحفظ. حاول مرة أخرى.");
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden border border-border animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-border/50 bg-muted/30 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-xl font-bold">إضافة طلب جديد</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Client Name */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">اسم المتبرع / العميل <span className="text-destructive">*</span></label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                placeholder="محمد أحمد..."
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">رقم الهاتف</label>
              <input
                type="text"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-left"
                placeholder="0912345678"
                value={formData.clientPhone}
                onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
              />
            </div>

            {/* Partner Page */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold">الصفحة / الشريك (اختياري)</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                value={formData.pageId}
                onChange={(e) => setFormData({ ...formData, pageId: e.target.value })}
              >
                <option value="">— بدون صفحة (مباشر) —</option>
                {pages?.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.name} {page.type === "association" ? "(جمعية)" : page.type === "individual" ? "(فرد)" : "(صفحة)"}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Type */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">نوع الخدمة <span className="text-destructive">*</span></label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                value={formData.serviceType}
                onChange={(e) => setFormData({ ...formData, serviceType: e.target.value as OrderServiceType })}
              >
                {Object.entries(SERVICE_TYPE_ARABIC).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            {/* Animal Type */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">نوع الذبيحة <span className="text-destructive">*</span></label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                value={formData.animalType}
                onChange={(e) => setFormData({ ...formData, animalType: e.target.value as OrderAnimalType })}
              >
                {Object.entries(ANIMAL_TYPE_ARABIC).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            {/* Country */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">دولة التنفيذ <span className="text-destructive">*</span></label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              >
                {AFRICAN_COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Booking Date */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">تاريخ الحجز</label>
              <input
                type="date"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                value={formData.bookingDate}
                onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })}
              />
            </div>

            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">المبلغ المدفوع <span className="text-destructive">*</span></label>
              <input
                type="number"
                min="1"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                placeholder="1500"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">طريقة الدفع <span className="text-destructive">*</span></label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as OrderPaymentMethod })}
              >
                {Object.entries(PAYMENT_METHOD_ARABIC).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold">ملاحظات</label>
              <textarea
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm"
                placeholder="أي ملاحظات إضافية..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          {error && (
            <div className="mx-6 mb-4 flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-sm text-destructive">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="px-6 pb-6 flex items-center justify-end gap-3 pt-2 border-t border-border/50 bg-muted/20">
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
              {createOrder.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  حفظ الطلب
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
