import { useState } from "react";
import {
  useGetOrders,
  useCreateOrder,
  useUpdateOrderStatus,
  useUploadVideo,
  useUploadReceipt,
  useDeleteOrder,
  useGetPages,
  OrderStatus,
  OrderServiceType,
  OrderAnimalType,
  OrderPaymentMethod,
  type Order,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  FORMAT_CURRENCY,
  STATUS_ARABIC,
  STATUS_COLORS,
  SERVICE_TYPE_ARABIC,
  ANIMAL_TYPE_ARABIC,
  PAYMENT_METHOD_ARABIC,
  PAYMENT_METHOD_ICONS,
} from "@/lib/constants";
import {
  Plus, Search, Filter, Video, X,
  ShoppingCart, Trash2, ExternalLink, Upload,
  CheckCircle2, AlertCircle, User, Phone, Globe2,
  Calendar, Wallet, CreditCard, Hash, Heart,
  StickyNote, Building2, Scissors, Link2, Eye,
  PlayCircle, MoreVertical, Star, Flame, Leaf,
  FileText, Printer, Receipt,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { OrderCertificate } from "@/components/OrderCertificate";

const AFRICAN_COUNTRIES = [
  "السودان", "إثيوبيا", "كينيا", "تنزانيا", "أوغندا", "الصومال",
  "موريتانيا", "مالي", "النيجر", "تشاد", "السنغال", "غينيا",
  "سيراليون", "ليبيريا", "ساحل العاج", "غانا", "نيجيريا", "موزمبيق",
];

const SERVICE_ICONS: Record<string, React.ElementType> = {
  aqeeqa: Star,
  sadaqa: Heart,
  nadr: Flame,
  other: Leaf,
};

const SERVICE_COLORS: Record<string, string> = {
  aqeeqa: "text-amber-600 bg-amber-50",
  sadaqa: "text-rose-600 bg-rose-50",
  nadr: "text-orange-600 bg-orange-50",
  other: "text-teal-600 bg-teal-50",
};

export default function Orders() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const { data: orders, isLoading } = useGetOrders(statusFilter ? { status: statusFilter } : {});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [certOrder, setCertOrder] = useState<Order | null>(null);
  const [uploadModal, setUploadModal] = useState<{ orderId: number; current?: string | null } | null>(null);
  const [receiptModal, setReceiptModal] = useState<{ orderId: number; current?: string | null } | null>(null);
  const [menuOpen, setMenuOpen] = useState<number | null>(null);
  const deleteOrder = useDeleteOrder();
  const queryClient = useQueryClient();

  const filteredOrders = orders?.filter((o) => {
    if (!search) return true;
    return (
      o.clientName.toLowerCase().includes(search.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (o.pageName && o.pageName.toLowerCase().includes(search.toLowerCase())) ||
      ((o as any).beneficiaryName && (o as any).beneficiaryName.toLowerCase().includes(search.toLowerCase()))
    );
  });

  const handleDelete = (id: number) => {
    if (!confirm("هل تريد حذف هذا الطلب نهائياً؟")) return;
    deleteOrder.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        setMenuOpen(null);
        if (selectedOrder?.id === id) setSelectedOrder(null);
      },
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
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
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <table className="w-full text-sm text-right">
                <thead className="bg-muted/40 text-muted-foreground font-semibold border-b border-border/50">
                  <tr>
                    <th className="px-5 py-4">رقم الطلب</th>
                    <th className="px-5 py-4">العميل / المُهدى عنه</th>
                    <th className="px-5 py-4">نوع الخدمة</th>
                    <th className="px-5 py-4">الدولة</th>
                    <th className="px-5 py-4">المبلغ</th>
                    <th className="px-5 py-4">الحالة</th>
                    <th className="px-5 py-4 text-center">وثائق</th>
                    <th className="px-5 py-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredOrders?.map((order) => {
                    const SvcIcon = SERVICE_ICONS[order.serviceType] || Leaf;
                    const svcColor = SERVICE_COLORS[order.serviceType] || "text-teal-600 bg-teal-50";
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-primary/5 transition-colors cursor-pointer group"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Hash className="w-3.5 h-3.5 text-muted-foreground/60" />
                            <span className="font-bold text-primary text-xs">{order.orderNumber}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-muted-foreground/60 flex-shrink-0" />
                            {order.clientName}
                          </div>
                          {(order as any).beneficiaryName && (
                            <div className="text-xs text-amber-700 mt-0.5 flex items-center gap-1">
                              <Heart className="w-3 h-3 fill-amber-600" />
                              <span>عن: {(order as any).beneficiaryName}</span>
                            </div>
                          )}
                          {order.pageName && (
                            <div className="text-xs text-emerald-700 mt-0.5 flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              {order.pageName}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${svcColor}`}>
                            <SvcIcon className="w-3.5 h-3.5" />
                            {SERVICE_TYPE_ARABIC[order.serviceType]}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Scissors className="w-3 h-3" />
                            {ANIMAL_TYPE_ARABIC[order.animalType]}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <Globe2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                            <span>{order.country}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-primary flex items-center gap-1">
                            <Wallet className="w-3.5 h-3.5 text-muted-foreground/60" />
                            {FORMAT_CURRENCY(order.amount)}
                          </div>
                        </td>
                        <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                          <StatusBadge status={order.status as OrderStatus} orderId={order.id} />
                        </td>
                        <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setCertOrder(order)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-all"
                              title="طباعة بطاقة الذبيحة"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">بطاقة</span>
                            </button>
                            <button
                              onClick={() => setUploadModal({ orderId: order.id, current: order.videoUrl })}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                order.videoUrl
                                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200"
                                  : "bg-muted/70 text-muted-foreground hover:bg-muted border border-border/50"
                              }`}
                              title={order.videoUrl ? "عرض الفيديو" : "رفع فيديو"}
                            >
                              {order.videoUrl ? <PlayCircle className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
                              <span className="hidden sm:inline">فيديو</span>
                            </button>
                            <button
                              onClick={() => setReceiptModal({ orderId: order.id, current: (order as any).receiptUrl })}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                (order as any).receiptUrl
                                  ? "bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-200"
                                  : "bg-muted/70 text-muted-foreground hover:bg-muted border border-border/50"
                              }`}
                              title={(order as any).receiptUrl ? "عرض الإيصال" : "رفع إيصال"}
                            >
                              {(order as any).receiptUrl ? <Receipt className="w-3.5 h-3.5" /> : <Receipt className="w-3.5 h-3.5 opacity-50" />}
                              <span className="hidden sm:inline">إيصال</span>
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-1.5 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <div className="relative inline-block">
                              <button
                                onClick={() => setMenuOpen(menuOpen === order.id ? null : order.id)}
                                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                              >
                                <MoreVertical className="w-4 h-4" />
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
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredOrders?.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-3 text-muted-foreground">
                          <ShoppingCart className="w-12 h-12 opacity-30" />
                          <p className="text-base">لا توجد طلبات مطابقة</p>
                          <button onClick={() => setIsCreateModalOpen(true)} className="text-primary hover:underline text-sm font-medium">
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

      {/* Modals */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onPrintCert={(order) => { setSelectedOrder(null); setCertOrder(order); }}
          onUploadVideo={(id, url) => setUploadModal({ orderId: id, current: url })}
          onUploadReceipt={(id, url) => setReceiptModal({ orderId: id, current: url })}
          onDelete={handleDelete}
        />
      )}
      {certOrder && (
        <OrderCertificate order={certOrder} onClose={() => setCertOrder(null)} />
      )}
      {isCreateModalOpen && <CreateOrderModal onClose={() => setIsCreateModalOpen(false)} />}
      {uploadModal && (
        <UploadModal
          orderId={uploadModal.orderId}
          currentUrl={uploadModal.current}
          onClose={() => setUploadModal(null)}
        />
      )}
      {receiptModal && (
        <ReceiptModal
          orderId={receiptModal.orderId}
          currentUrl={receiptModal.current}
          onClose={() => setReceiptModal(null)}
        />
      )}
    </AppLayout>
  );
}

/* ─── Order Detail Modal ─── */
function OrderDetailModal({
  order,
  onClose,
  onPrintCert,
  onUploadVideo,
  onUploadReceipt,
  onDelete,
}: {
  order: Order;
  onClose: () => void;
  onPrintCert: (order: Order) => void;
  onUploadVideo: (id: number, url: string | null | undefined) => void;
  onUploadReceipt: (id: number, url: string | null | undefined) => void;
  onDelete: (id: number) => void;
}) {
  const SvcIcon = SERVICE_ICONS[order.serviceType] || Leaf;
  const svcColor = SERVICE_COLORS[order.serviceType] || "text-teal-600 bg-teal-50";
  const beneficiaryName = (order as any).beneficiaryName;

  const infoRows: { icon: React.ElementType; label: string; value: React.ReactNode; color?: string }[] = [
    {
      icon: Hash,
      label: "رقم الطلب",
      value: <span className="font-bold text-primary">#{order.orderNumber}</span>,
    },
    {
      icon: User,
      label: "اسم المتبرع / العميل",
      value: <span className="font-semibold">{order.clientName}</span>,
    },
    ...(beneficiaryName ? [{
      icon: Heart,
      label: "مُهدى عنه / المُعَقَّق عنه",
      value: <span className="font-bold text-amber-700">{beneficiaryName}</span>,
      color: "text-amber-600",
    }] : []),
    {
      icon: Phone,
      label: "رقم الهاتف",
      value: order.clientPhone || <span className="text-muted-foreground italic">غير محدد</span>,
    },
    {
      icon: Building2,
      label: "الصفحة / الشريك",
      value: order.pageName || <span className="text-muted-foreground italic">بدون صفحة</span>,
      color: "text-emerald-600",
    },
    {
      icon: SvcIcon,
      label: "نوع الخدمة",
      value: (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${svcColor}`}>
          <SvcIcon className="w-3.5 h-3.5" />
          {SERVICE_TYPE_ARABIC[order.serviceType]}
        </span>
      ),
    },
    {
      icon: Scissors,
      label: "نوع الذبيحة",
      value: ANIMAL_TYPE_ARABIC[order.animalType],
    },
    {
      icon: Globe2,
      label: "دولة التنفيذ",
      value: <span className="flex items-center gap-1.5"><span className="text-xl">🌍</span>{order.country}</span>,
      color: "text-blue-600",
    },
    {
      icon: Wallet,
      label: "المبلغ المدفوع",
      value: <span className="text-xl font-bold text-primary">{FORMAT_CURRENCY(order.amount)}</span>,
    },
    {
      icon: CreditCard,
      label: "طريقة الدفع",
      value: PAYMENT_METHOD_ARABIC[order.paymentMethod] || order.paymentMethod,
    },
    {
      icon: Calendar,
      label: "تاريخ الحجز",
      value: order.bookingDate
        ? new Date(order.bookingDate).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })
        : <span className="text-muted-foreground italic">غير محدد</span>,
    },
    {
      icon: Calendar,
      label: "تاريخ الإنشاء",
      value: new Date(order.createdAt).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    },
    ...(order.notes ? [{
      icon: StickyNote,
      label: "ملاحظات",
      value: <span className="text-muted-foreground">{order.notes}</span>,
    }] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-card rounded-3xl w-full max-w-2xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-l from-primary to-emerald-700 text-white p-6 flex-shrink-0">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
          <div className="relative flex justify-between items-start">
            <div>
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm mb-3`}>
                <SvcIcon className="w-4 h-4" />
                {SERVICE_TYPE_ARABIC[order.serviceType]} • {ANIMAL_TYPE_ARABIC[order.animalType]}
              </div>
              <h2 className="text-2xl font-bold">{order.clientName}</h2>
              {beneficiaryName && (
                <p className="mt-1 text-white/80 flex items-center gap-1.5 text-sm">
                  <Heart className="w-4 h-4 fill-white/60" />
                  <span>عن روح: </span>
                  <span className="font-bold text-white">{beneficiaryName}</span>
                </p>
              )}
              <p className="text-white/60 text-xs mt-2 flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" />
                {order.orderNumber}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <StatusBadge status={order.status as OrderStatus} orderId={order.id} light />
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-3">
          {infoRows.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-start gap-4 p-3.5 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors border border-border/30">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color ? `bg-white border border-border/50` : "bg-white border border-border/50"}`}>
                <Icon className={`w-4.5 h-4.5 ${color || "text-primary"}`} style={{ width: "18px", height: "18px" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground font-medium mb-0.5">{label}</p>
                <div className="text-sm">{value}</div>
              </div>
            </div>
          ))}

          {/* Certificate, Video & Receipt section */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {/* Certificate card */}
            <div
              className="rounded-xl p-3 border cursor-pointer transition-all hover:shadow-md bg-amber-50 border-amber-300 hover:bg-amber-100"
              onClick={() => onPrintCert(order)}
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-amber-600 text-white">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <p className="font-semibold text-xs text-amber-800">بطاقة الذبيحة</p>
              </div>
              <p className="text-xs text-amber-700 flex items-center gap-1">
                <Printer className="w-3 h-3" />
                طباعة / PDF
              </p>
            </div>

            {/* Video card */}
            <div
              className={`rounded-xl p-3 border cursor-pointer transition-all hover:shadow-md ${
                order.videoUrl
                  ? "bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
                  : "bg-muted/40 border-border/50 hover:bg-muted/60"
              }`}
              onClick={() => onUploadVideo(order.id, order.videoUrl)}
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${order.videoUrl ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"}`}>
                  <Video className="w-3.5 h-3.5" />
                </div>
                <p className="font-semibold text-xs">الفيديو</p>
              </div>
              {order.videoUrl ? (
                <div className="flex items-center gap-1 text-xs text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>تم الرفع</span>
                  <a href={order.videoUrl} target="_blank" rel="noopener noreferrer" className="mr-auto hover:underline flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  رفع رابط
                </p>
              )}
            </div>

            {/* Receipt card */}
            <div
              className={`rounded-xl p-3 border cursor-pointer transition-all hover:shadow-md ${
                (order as any).receiptUrl
                  ? "bg-blue-50 border-blue-200 hover:bg-blue-100"
                  : "bg-muted/40 border-border/50 hover:bg-muted/60"
              }`}
              onClick={() => onUploadReceipt(order.id, (order as any).receiptUrl)}
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${(order as any).receiptUrl ? "bg-blue-500 text-white" : "bg-muted text-muted-foreground"}`}>
                  <Receipt className="w-3.5 h-3.5" />
                </div>
                <p className="font-semibold text-xs">الإيصال</p>
              </div>
              {(order as any).receiptUrl ? (
                <div className="flex items-center gap-1 text-xs text-blue-700">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>تم الرفع</span>
                  <a href={(order as any).receiptUrl} target="_blank" rel="noopener noreferrer" className="mr-auto hover:underline flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  رفع إيصال
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border/50 bg-muted/20 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => { if (confirm("هل تريد حذف هذا الطلب؟")) { onDelete(order.id); onClose(); } }}
            className="flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition-colors font-medium"
          >
            <Trash2 className="w-4 h-4" />
            حذف الطلب
          </button>
          <button onClick={onClose} className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors">
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Status Badge ─── */
function StatusBadge({ status, orderId, light }: { status: OrderStatus; orderId: number; light?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const updateStatus = useUpdateOrderStatus();
  const queryClient = useQueryClient();

  const handleUpdate = (newStatus: OrderStatus) => {
    updateStatus.mutate({ id: orderId, data: { status: newStatus } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        setIsOpen(false);
      },
    });
  };

  const lightColors: Record<OrderStatus, string> = {
    new: "bg-blue-500/20 text-blue-100 border-blue-400/40",
    in_progress: "bg-orange-500/20 text-orange-100 border-orange-400/40",
    slaughtered: "bg-purple-500/20 text-purple-100 border-purple-400/40",
    video_uploaded: "bg-cyan-500/20 text-cyan-100 border-cyan-400/40",
    delivered: "bg-green-500/20 text-green-100 border-green-400/40",
  };

  return (
    <div className="relative inline-block text-right">
      <button
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border transition-all hover:shadow-sm cursor-pointer ${light ? lightColors[status] : STATUS_COLORS[status]}`}
      >
        {STATUS_ARABIC[status]}
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} />
          <div className="absolute top-full mt-1 right-0 w-44 bg-card border border-border shadow-xl rounded-xl z-40 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-150">
            {Object.entries(STATUS_ARABIC).map(([key, label]) => (
              <button
                key={key}
                onClick={(e) => { e.stopPropagation(); handleUpdate(key as OrderStatus); }}
                className={`w-full text-right px-4 py-2.5 text-sm hover:bg-muted transition-colors flex items-center gap-2 ${status === key ? "font-bold text-primary bg-primary/5" : ""}`}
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

/* ─── Upload Modal (Video only) ─── */
function UploadModal({ orderId, currentUrl, onClose }: { orderId: number; currentUrl?: string | null; onClose: () => void }) {
  const [url, setUrl] = useState(currentUrl || "");
  const [success, setSuccess] = useState(false);
  const uploadVideo = useUploadVideo();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    uploadVideo.mutate({ id: orderId, data: { url: url.trim() } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        setSuccess(true);
        setTimeout(onClose, 1200);
      },
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl border border-border animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-5 border-b border-border/50 bg-muted/30">
          <div className="flex items-center gap-3">
            <Video className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">رفع رابط الفيديو</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="w-14 h-14 text-green-500" />
              <p className="font-bold text-green-700 text-lg">تم الحفظ بنجاح!</p>
            </div>
          ) : (
            <>
              {currentUrl && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-xl border border-border/50 text-sm">
                  <Link2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 truncate">
                    <span className="truncate">رابط الفيديو الحالي</span>
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-semibold">رابط الفيديو</label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  placeholder="https://drive.google.com/... أو YouTube"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-left text-sm"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  ارفع الفيديو على Google Drive أو YouTube ثم انسخ الرابط هنا
                </p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-muted hover:bg-muted/80 font-medium text-sm transition-colors">إلغاء</button>
                <button
                  type="submit"
                  disabled={uploadVideo.isPending || !url.trim()}
                  className="flex-1 py-2.5 rounded-xl text-white font-bold shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm bg-primary hover:bg-primary/90 shadow-primary/20"
                >
                  {uploadVideo.isPending ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <Upload className="w-4 h-4" />}
                  حفظ الرابط
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

/* ─── Receipt Upload Modal ─── */
function ReceiptModal({ orderId, currentUrl, onClose }: { orderId: number; currentUrl?: string | null; onClose: () => void }) {
  const [url, setUrl] = useState(currentUrl || "");
  const [success, setSuccess] = useState(false);
  const uploadReceipt = useUploadReceipt();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    uploadReceipt.mutate({ id: orderId, data: { url: url.trim() } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        setSuccess(true);
        setTimeout(onClose, 1200);
      },
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl border border-border animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-5 border-b border-border/50 bg-blue-50">
          <div className="flex items-center gap-3">
            <Receipt className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold">إيصال التحويل / الدفع</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-blue-100 rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="w-14 h-14 text-green-500" />
              <p className="font-bold text-green-700 text-lg">تم حفظ الإيصال!</p>
            </div>
          ) : (
            <>
              {currentUrl && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl border border-blue-200 text-sm">
                  <Receipt className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 truncate">
                    <span className="truncate">الإيصال الحالي</span>
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-semibold">رابط الإيصال</label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  placeholder="https://drive.google.com/... أو رابط صورة الإيصال"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all text-left text-sm"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  ارفع صورة الإيصال على Google Drive ثم انسخ رابط المشاركة هنا
                </p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-muted hover:bg-muted/80 font-medium text-sm transition-colors">إلغاء</button>
                <button
                  type="submit"
                  disabled={uploadReceipt.isPending || !url.trim()}
                  className="flex-1 py-2.5 rounded-xl text-white font-bold shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm bg-blue-600 hover:bg-blue-700"
                >
                  {uploadReceipt.isPending ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <Receipt className="w-4 h-4" />}
                  حفظ الإيصال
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
    beneficiaryName: "",
    notes: "",
    bookingDate: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formData.clientName.trim()) { setError("اسم العميل مطلوب"); return; }
    if (!formData.amount || Number(formData.amount) <= 0) { setError("يرجى إدخال المبلغ"); return; }

    createOrder.mutate({
      data: {
        clientName: formData.clientName.trim(),
        clientPhone: formData.clientPhone.trim() || undefined,
        pageId: formData.pageId ? Number(formData.pageId) : undefined,
        serviceType: formData.serviceType,
        animalType: formData.animalType,
        country: formData.country,
        amount: Number(formData.amount),
        paymentMethod: formData.paymentMethod,
        beneficiaryName: formData.beneficiaryName.trim() || undefined,
        notes: formData.notes.trim() || undefined,
        bookingDate: formData.bookingDate || undefined,
      },
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
        onClose();
      },
      onError: () => setError("حدث خطأ أثناء الحفظ. حاول مرة أخرى."),
    });
  };

  const SvcIcon = SERVICE_ICONS[formData.serviceType] || Leaf;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl">
      <div className="bg-card rounded-2xl w-full max-w-2xl shadow-2xl border border-border flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-border/50 bg-muted/30 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold">إضافة طلب جديد</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Client Name */}
            <Field icon={User} label="اسم المتبرع / العميل" required>
              <input type="text" placeholder="محمد أحمد..." className={inputClass} value={formData.clientName} onChange={(e) => setFormData({ ...formData, clientName: e.target.value })} />
            </Field>

            {/* Phone */}
            <Field icon={Phone} label="رقم الهاتف">
              <input type="text" dir="ltr" placeholder="0912345678" className={`${inputClass} text-left`} value={formData.clientPhone} onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })} />
            </Field>

            {/* Beneficiary Name - spans full width */}
            <div className="md:col-span-2">
              <Field icon={Heart} label="اسم المُهدى عنه / المُعَقَّق عنه (اختياري)" iconColor="text-rose-500">
                <input type="text" placeholder="اسم الشخص المُهدى إليه الأضحية أو العقيقة..." className={inputClass} value={formData.beneficiaryName} onChange={(e) => setFormData({ ...formData, beneficiaryName: e.target.value })} />
              </Field>
            </div>

            {/* Partner Page */}
            <div className="md:col-span-2">
              <Field icon={Building2} label="الصفحة / الشريك (اختياري)" iconColor="text-emerald-600">
                <select className={inputClass} value={formData.pageId} onChange={(e) => setFormData({ ...formData, pageId: e.target.value })}>
                  <option value="">— بدون صفحة —</option>
                  {pages?.map((page) => (
                    <option key={page.id} value={page.id}>{page.name}</option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Service Type */}
            <Field icon={SvcIcon} label="نوع الخدمة" required iconColor={SERVICE_COLORS[formData.serviceType]?.split(" ")[0]}>
              <select className={inputClass} value={formData.serviceType} onChange={(e) => setFormData({ ...formData, serviceType: e.target.value as OrderServiceType })}>
                {Object.entries(SERVICE_TYPE_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>

            {/* Animal Type */}
            <Field icon={Scissors} label="نوع الذبيحة" required>
              <select className={inputClass} value={formData.animalType} onChange={(e) => setFormData({ ...formData, animalType: e.target.value as OrderAnimalType })}>
                {Object.entries(ANIMAL_TYPE_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>

            {/* Country */}
            <Field icon={Globe2} label="دولة التنفيذ" required iconColor="text-blue-600">
              <select className={inputClass} value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })}>
                {AFRICAN_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>

            {/* Booking Date */}
            <Field icon={Calendar} label="تاريخ الحجز">
              <input type="date" className={inputClass} value={formData.bookingDate} onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })} />
            </Field>

            {/* Amount */}
            <Field icon={Wallet} label="المبلغ المدفوع" required iconColor="text-primary">
              <input type="number" min="1" placeholder="1500" className={inputClass} value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} />
            </Field>

            {/* Payment Method */}
            <Field icon={CreditCard} label="طريقة الدفع" required>
              <select className={inputClass} value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as OrderPaymentMethod })}>
                {Object.entries(PAYMENT_METHOD_ARABIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>

            {/* Notes */}
            <div className="md:col-span-2">
              <Field icon={StickyNote} label="ملاحظات">
                <textarea rows={3} placeholder="أي ملاحظات..." className={`${inputClass} resize-none`} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
              </Field>
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-sm text-destructive">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-border/50">
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl bg-muted hover:bg-muted/80 font-medium text-sm transition-colors">إلغاء</button>
            <button
              type="submit"
              disabled={createOrder.isPending}
              className="px-8 py-2.5 rounded-xl text-white bg-primary hover:bg-primary/90 font-bold shadow-lg shadow-primary/20 transition-all disabled:opacity-50 flex items-center gap-2 text-sm"
            >
              {createOrder.isPending ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <Plus className="w-4 h-4" />}
              حفظ الطلب
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputClass = "w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm";

function Field({ icon: Icon, label, required, iconColor, children }: { icon: React.ElementType; label: string; required?: boolean; iconColor?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
        <Icon className={`w-3.5 h-3.5 ${iconColor || "text-muted-foreground"}`} />
        {label}
        {required && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}
