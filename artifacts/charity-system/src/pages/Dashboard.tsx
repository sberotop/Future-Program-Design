import { useGetDashboardStats } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";
import { 
  TrendingUp, 
  ShoppingBag, 
  Clock, 
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { FORMAT_CURRENCY, STATUS_ARABIC, STATUS_COLORS, SERVICE_TYPE_ARABIC } from "@/lib/constants";

export default function Dashboard() {
  const { data: stats, isLoading, error } = useGetDashboardStats();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  if (error || !stats) {
    return (
      <AppLayout>
        <div className="bg-destructive/10 text-destructive p-6 rounded-2xl flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-12 h-12 mb-4 opacity-80" />
          <h2 className="text-xl font-bold">حدث خطأ في تحميل البيانات</h2>
          <p className="mt-2 text-destructive/80">يرجى المحاولة مرة أخرى لاحقاً.</p>
        </div>
      </AppLayout>
    );
  }

  const COLORS = ['#1a7a4a', '#c5a028', '#2563eb', '#7c3aed', '#ea580c'];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">مرحباً بك في لوحة القيادة</h1>
            <p className="text-muted-foreground mt-1">نظرة عامة على أداء المؤسسة وحالة الطلبات.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <StatCard 
            title="إجمالي الإيرادات" 
            value={FORMAT_CURRENCY(stats.totalRevenue)} 
            icon={<TrendingUp className="w-6 h-6 text-primary" />} 
            trend="+12% عن الشهر الماضي"
            trendUp={true}
          />
          <StatCard 
            title="إجمالي الطلبات" 
            value={stats.totalOrders} 
            icon={<ShoppingBag className="w-6 h-6 text-secondary" />} 
            trend="+5% عن الشهر الماضي"
            trendUp={true}
          />
          <StatCard 
            title="طلبات قيد التنفيذ" 
            value={stats.inProgressOrders} 
            icon={<Clock className="w-6 h-6 text-blue-600" />} 
            trend="تحتاج إلى متابعة"
            trendUp={false}
          />
          <StatCard 
            title="الطلبات المكتملة" 
            value={stats.completedOrders} 
            icon={<CheckCircle2 className="w-6 h-6 text-green-600" />} 
            trend="تم التسليم بنجاح"
            trendUp={true}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
            <h3 className="font-display font-bold text-lg mb-6">الإيرادات الشهرية</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.monthlyRevenue} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(val) => `£${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    formatter={(value: number) => [FORMAT_CURRENCY(value), 'الإيرادات']}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Service Types Chart */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
            <h3 className="font-display font-bold text-lg mb-6">الطلبات حسب نوع الخدمة</h3>
            <div className="h-72 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.ordersByServiceType.map(item => ({ ...item, name: SERVICE_TYPE_ARABIC[item.name as any] || item.name }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stats.ordersByServiceType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/20">
            <h3 className="font-display font-bold text-lg">أحدث الطلبات</h3>
            <button className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">عرض الكل</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-muted/50 text-muted-foreground font-medium">
                <tr>
                  <th className="px-6 py-4">رقم الطلب</th>
                  <th className="px-6 py-4">العميل</th>
                  <th className="px-6 py-4">الخدمة</th>
                  <th className="px-6 py-4">المبلغ</th>
                  <th className="px-6 py-4">الحالة</th>
                  <th className="px-6 py-4">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium">#{order.orderNumber}</td>
                    <td className="px-6 py-4">{order.clientName}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-secondary/10 text-secondary-foreground text-xs font-medium">
                        {SERVICE_TYPE_ARABIC[order.serviceType]}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold">{FORMAT_CURRENCY(order.amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[order.status]}`}>
                        {STATUS_ARABIC[order.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString('ar-EG')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {stats.recentOrders.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">لا توجد طلبات حديثة</div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon, trend, trendUp }: any) {
  return (
    <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-shadow group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-muted-foreground text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-display font-bold text-foreground mt-2 group-hover:text-primary transition-colors">{value}</h3>
        </div>
        <div className="p-3 bg-muted/50 rounded-xl">
          {icon}
        </div>
      </div>
      <div className={`mt-4 text-xs font-medium ${trendUp ? 'text-emerald-600' : 'text-amber-600'}`}>
        {trend}
      </div>
    </div>
  );
}
