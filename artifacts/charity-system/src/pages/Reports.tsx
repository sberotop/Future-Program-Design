import { useState } from "react";
import { useGetOrdersReport } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { FORMAT_CURRENCY, SERVICE_TYPE_ARABIC, ANIMAL_TYPE_ARABIC } from "@/lib/constants";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { FileText, Calendar, Filter } from "lucide-react";

export default function Reports() {
  // Simplistic filter state for demo
  const [dateRange, setDateRange] = useState("month");
  const { data: report, isLoading } = useGetOrdersReport({}); // In real app, pass dates

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-6 rounded-2xl border border-border/50 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">التقارير الشاملة</h1>
              <p className="text-muted-foreground text-sm">تحليل تفصيلي لأداء المؤسسة والطلبات</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select 
              className="px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20"
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
            >
              <option value="today">اليوم</option>
              <option value="week">هذا الأسبوع</option>
              <option value="month">هذا الشهر</option>
              <option value="year">هذا العام</option>
            </select>
            <button className="p-2.5 bg-muted hover:bg-muted/80 rounded-xl transition-colors">
              <Filter className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {isLoading ? (
           <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
        ) : report ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-primary text-white rounded-2xl p-6 shadow-lg shadow-primary/20 bg-[url('/images/islamic-pattern.png')] bg-cover bg-blend-overlay bg-black/10">
                <p className="text-white/80 font-medium mb-1">إجمالي الإيرادات للفترة</p>
                <h3 className="text-4xl font-bold font-display">{FORMAT_CURRENCY(report.totalRevenue)}</h3>
              </div>
              <div className="bg-secondary text-white rounded-2xl p-6 shadow-lg shadow-secondary/20">
                <p className="text-white/80 font-medium mb-1">إجمالي الطلبات المنفذة</p>
                <h3 className="text-4xl font-bold font-display">{report.totalOrders} <span className="text-xl font-normal">طلب</span></h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                <h3 className="font-display font-bold text-lg mb-6">التوزيع حسب الدولة</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.byCountry} layout="vertical" margin={{ left: 50, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis dataKey="name" type="category" tick={{ fill: 'hsl(var(--foreground))', fontWeight: 'bold' }} width={80} />
                      <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                <h3 className="font-display font-bold text-lg mb-6">التوزيع حسب نوع الذبيحة</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.byAnimalType.map(i => ({...i, name: ANIMAL_TYPE_ARABIC[i.name as any] || i.name}))} margin={{ top: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fill: 'hsl(var(--foreground))', fontWeight: 'bold' }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="value" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} barSize={50} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </AppLayout>
  );
}
