import type { Order } from "@workspace/api-client-react";
import { SERVICE_TYPE_ARABIC, ANIMAL_TYPE_ARABIC } from "@/lib/constants";
import { X, Printer } from "lucide-react";

interface Props {
  order: Order;
  onClose: () => void;
}

export function OrderCertificate({ order, onClose }: Props) {
  const beneficiaryName = (order as any).beneficiaryName;
  const today = new Date().toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Print CSS — injected into <head> via style tag */}
      <style>{`
        @media print {
          body > *:not(#print-root) { display: none !important; }
          #print-root { display: block !important; position: fixed; inset: 0; background: white; z-index: 99999; }
          .no-print { display: none !important; }
          .print-page {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            padding: 0;
            box-shadow: none !important;
            border: none !important;
          }
          @page { size: A4 portrait; margin: 0; }
        }
      `}</style>

      {/* Backdrop */}
      <div
        id="print-root"
        className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        dir="rtl"
      >
        {/* Control bar — hidden on print */}
        <div className="no-print fixed top-4 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3 border border-white/20 shadow-2xl">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-xl font-bold shadow-lg hover:bg-primary/90 transition-colors"
          >
            <Printer className="w-5 h-5" />
            طباعة / حفظ PDF
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl font-medium transition-colors"
          >
            <X className="w-4 h-4" />
            إغلاق
          </button>
        </div>

        {/* A4 Certificate */}
        <div
          className="print-page bg-white rounded-2xl shadow-2xl overflow-hidden no-print-shadow"
          style={{ width: "210mm", minHeight: "297mm", marginTop: "70px" }}
        >
          {/* Top gold band */}
          <div className="h-4 bg-gradient-to-l from-yellow-600 via-yellow-400 to-yellow-600" />

          {/* Green header */}
          <div className="bg-gradient-to-br from-emerald-800 to-emerald-700 px-10 py-8 text-white text-center relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            {/* Bismillah */}
            <p className="text-yellow-300 text-xl font-bold mb-3 tracking-widest" style={{ fontFamily: "serif" }}>
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
            </p>

            {/* Institution name */}
            <h1 className="text-3xl font-black text-white mb-1">مؤسسة الرشيدي</h1>
            <p className="text-emerald-200 text-sm tracking-wider">نظام الإدارة الموحد للصدقات والعقائق</p>

            {/* Divider */}
            <div className="flex items-center gap-3 mt-5 justify-center">
              <div className="h-px flex-1 bg-yellow-400/40 max-w-24" />
              <span className="text-yellow-400 text-lg">✦</span>
              <div className="h-px flex-1 bg-yellow-400/40 max-w-24" />
            </div>
          </div>

          {/* Certificate title */}
          <div className="text-center py-6 border-b-2 border-dashed border-emerald-200 bg-emerald-50/30">
            <div className="inline-flex items-center gap-3 px-8 py-2.5 bg-white border-2 border-emerald-600 rounded-full shadow-sm">
              <span className="text-emerald-700 text-xl">🌿</span>
              <h2 className="text-xl font-black text-emerald-800 tracking-wide">بطاقة تنفيذ الذبيحة</h2>
              <span className="text-emerald-700 text-xl">🌿</span>
            </div>
          </div>

          {/* Main content */}
          <div className="px-12 py-8 space-y-0">

            {/* Order number + date */}
            <div className="flex justify-between items-center mb-8 text-sm text-gray-500">
              <span className="font-mono bg-gray-100 px-3 py-1 rounded-lg">#{order.orderNumber}</span>
              <span>{today}</span>
            </div>

            {/* Service badge */}
            <div className="flex justify-center mb-8">
              <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white px-10 py-4 rounded-2xl text-center shadow-lg shadow-emerald-200">
                <p className="text-xs text-emerald-200 mb-1 font-medium">نوع الخدمة</p>
                <p className="text-2xl font-black">
                  {SERVICE_TYPE_ARABIC[order.serviceType]} {ANIMAL_TYPE_ARABIC[order.animalType]}
                </p>
              </div>
            </div>

            {/* Beneficiary — the star of the show */}
            {beneficiaryName && (
              <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-6 mb-6 text-center relative">
                <div className="absolute -top-3 right-1/2 translate-x-1/2 bg-white px-4">
                  <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
                    المُهدى عنه / المُعَقَّق عنه
                  </span>
                </div>
                <div className="flex items-center justify-center gap-3 mt-2">
                  <span className="text-2xl">❤️</span>
                  <p className="text-3xl font-black text-amber-800" style={{ fontFamily: "serif" }}>
                    {beneficiaryName}
                  </p>
                  <span className="text-2xl">❤️</span>
                </div>
                <p className="text-amber-600 text-sm mt-2 font-medium">
                  اللهم تقبّل منّا هذه الذبيحة عن روح {beneficiaryName}
                </p>
              </div>
            )}

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <InfoBox label="اسم المتبرع" value={order.clientName} icon="👤" />
              <InfoBox label="دولة التنفيذ" value={order.country} icon="🌍" />
              {order.clientPhone && (
                <InfoBox label="رقم الهاتف" value={order.clientPhone} icon="📞" dir="ltr" />
              )}
              {order.pageName && (
                <InfoBox label="الصفحة / الشريك" value={order.pageName} icon="🏢" />
              )}
              {order.bookingDate && (
                <InfoBox
                  label="تاريخ الحجز"
                  value={new Date(order.bookingDate).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}
                  icon="📅"
                />
              )}
            </div>

            {/* Notes */}
            {order.notes && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6">
                <p className="text-xs font-bold text-gray-500 mb-2 flex items-center gap-1.5">
                  <span>📝</span> ملاحظات وتعليمات التنفيذ
                </p>
                <p className="text-gray-800 leading-relaxed text-sm">{order.notes}</p>
              </div>
            )}

            {/* Dua / supplication */}
            <div className="text-center bg-emerald-50 border border-emerald-200 rounded-xl p-5 mb-6">
              <p className="text-emerald-800 font-bold text-base leading-relaxed" style={{ fontFamily: "serif" }}>
                « اللَّهُمَّ تَقَبَّلْ مِنَّا إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ »
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-12 pb-8">
            <div className="border-t-2 border-dashed border-gray-200 pt-6 flex justify-between items-end">
              {/* Signature left */}
              <div className="text-center">
                <div className="w-36 border-b border-gray-400 mb-2 h-8" />
                <p className="text-xs text-gray-500">توقيع المنفذ</p>
              </div>

              {/* Center seal */}
              <div className="text-center">
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-emerald-400 flex items-center justify-center text-emerald-600 text-xs font-bold">
                  ختم<br />المؤسسة
                </div>
              </div>

              {/* Signature right */}
              <div className="text-center">
                <div className="w-36 border-b border-gray-400 mb-2 h-8" />
                <p className="text-xs text-gray-500">توقيع المدير</p>
              </div>
            </div>
          </div>

          {/* Bottom gold band */}
          <div className="h-4 bg-gradient-to-l from-yellow-600 via-yellow-400 to-yellow-600" />
        </div>
      </div>
    </>
  );
}

function InfoBox({ label, value, icon, dir }: { label: string; value: string; icon: string; dir?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <p className="text-xs text-gray-400 font-medium mb-1 flex items-center gap-1">
        <span>{icon}</span>
        {label}
      </p>
      <p className="font-bold text-gray-800 text-sm" dir={dir}>{value}</p>
    </div>
  );
}
