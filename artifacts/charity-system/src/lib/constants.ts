import { OrderStatus, OrderServiceType, OrderAnimalType, OrderPaymentMethod, PageType, TransactionType, UserRole } from "@workspace/api-client-react";

export const STATUS_ARABIC: Record<OrderStatus, string> = {
  [OrderStatus.new]: "جديد",
  [OrderStatus.in_progress]: "جاري التنفيذ",
  [OrderStatus.slaughtered]: "تم الذبح",
  [OrderStatus.video_uploaded]: "تم رفع الفيديو",
  [OrderStatus.delivered]: "تم التسليم",
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.new]: "bg-blue-100 text-blue-800 border-blue-200",
  [OrderStatus.in_progress]: "bg-orange-100 text-orange-800 border-orange-200",
  [OrderStatus.slaughtered]: "bg-purple-100 text-purple-800 border-purple-200",
  [OrderStatus.video_uploaded]: "bg-cyan-100 text-cyan-800 border-cyan-200",
  [OrderStatus.delivered]: "bg-green-100 text-green-800 border-green-200",
};

export const SERVICE_TYPE_ARABIC: Record<OrderServiceType, string> = {
  [OrderServiceType.aqeeqa]: "عقيقة",
  [OrderServiceType.sadaqa]: "صدقة",
  [OrderServiceType.nadr]: "نذر",
  [OrderServiceType.other]: "أخرى",
};

export const ANIMAL_TYPE_ARABIC: Record<OrderAnimalType, string> = {
  [OrderAnimalType.sheep]: "خروف",
  [OrderAnimalType.goat]: "ماعز",
  [OrderAnimalType.cow]: "عجل",
  [OrderAnimalType.other]: "أخرى",
};

export const PAYMENT_METHOD_ARABIC: Record<OrderPaymentMethod, string> = {
  [OrderPaymentMethod.cash]: "نقداً",
  [OrderPaymentMethod.vodafone_cash]: "فودافون كاش",
  [OrderPaymentMethod.instapay]: "إنستا باي",
  [OrderPaymentMethod.transfer]: "تحويل بنكي",
  [OrderPaymentMethod.other]: "أخرى",
};

export const PAYMENT_METHOD_ICONS: Record<OrderPaymentMethod, string> = {
  [OrderPaymentMethod.cash]: "💵",
  [OrderPaymentMethod.vodafone_cash]: "📱",
  [OrderPaymentMethod.instapay]: "⚡",
  [OrderPaymentMethod.transfer]: "🏦",
  [OrderPaymentMethod.other]: "💳",
};

export const PAGE_TYPE_ARABIC: Record<PageType, string> = {
  [PageType.page]: "صفحة",
  [PageType.association]: "جمعية",
  [PageType.individual]: "فرد",
};

export const TRANSACTION_TYPE_ARABIC: Record<TransactionType, string> = {
  [TransactionType.income]: "إيداع",
  [TransactionType.expense]: "مصروف",
  [TransactionType.payment]: "تسديد",
  [TransactionType.salary]: "راتب موظف",
  [TransactionType.loan]: "سلفة موظف",
  [TransactionType.loan_repayment]: "سداد سلفة",
};

export const TRANSACTION_TYPE_COLORS: Record<TransactionType, string> = {
  [TransactionType.income]: "bg-emerald-100 text-emerald-800 border-emerald-200",
  [TransactionType.expense]: "bg-rose-100 text-rose-800 border-rose-200",
  [TransactionType.payment]: "bg-blue-100 text-blue-800 border-blue-200",
  [TransactionType.salary]: "bg-violet-100 text-violet-800 border-violet-200",
  [TransactionType.loan]: "bg-amber-100 text-amber-800 border-amber-200",
  [TransactionType.loan_repayment]: "bg-teal-100 text-teal-800 border-teal-200",
};

export const TRANSACTION_IS_DEBIT: Record<TransactionType, boolean> = {
  [TransactionType.income]: false,
  [TransactionType.expense]: true,
  [TransactionType.payment]: true,
  [TransactionType.salary]: true,
  [TransactionType.loan]: true,
  [TransactionType.loan_repayment]: false,
};

export const ROLE_ARABIC: Record<UserRole, string> = {
  [UserRole.admin]: "مدير النظام",
  [UserRole.receptionist]: "موظف استقبال",
  [UserRole.designer]: "مصمم",
  [UserRole.executor]: "منفذ",
};

export const FORMAT_CURRENCY = (amount: number | string) => {
  return new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP' }).format(Number(amount));
};
