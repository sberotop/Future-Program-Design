import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  WalletCards, 
  BarChart3, 
  Settings,
  LogOut,
  Menu,
  CloudMoon,
  Sun,
  Bell
} from "lucide-react";
import { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "الرئيسية", icon: LayoutDashboard },
    { href: "/orders", label: "الطلبات", icon: ShoppingCart },
    { href: "/pages", label: "الصفحات والشركاء", icon: Users },
    { href: "/accounts", label: "الحسابات والخزنة", icon: WalletCards },
    { href: "/reports", label: "التقارير", icon: BarChart3 },
    { href: "/users", label: "المستخدمون", icon: Settings },
  ];

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden" dir="rtl">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={toggleMenu}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 start-0 z-50 w-72 bg-sidebar text-sidebar-foreground shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 flex flex-col",
        isMobileMenuOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-sidebar-border/50 bg-sidebar-accent/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-yellow-600 flex items-center justify-center shadow-lg shadow-black/10">
            <span className="font-display font-bold text-white text-xl">ص</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white">إدارة الصدقات</h1>
            <p className="text-sidebar-foreground/70 text-xs">نظام الإدارة الموحد</p>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                <span className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-sidebar-primary text-white shadow-md shadow-sidebar-primary/20 font-semibold" 
                    : "hover:bg-sidebar-accent hover:text-white text-sidebar-foreground/80"
                )}>
                  <item.icon className={cn(
                    "w-5 h-5 transition-transform duration-200", 
                    isActive ? "scale-110" : "group-hover:scale-110"
                  )} />
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border/50">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white transition-all cursor-pointer">
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Decorative Background Image */}
        <div 
          className="absolute inset-0 opacity-5 pointer-events-none z-0" 
          style={{ 
            backgroundImage: `url(${import.meta.env.BASE_URL}images/islamic-pattern.png)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }} 
        />

        {/* Topbar */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 border-b border-border/50 bg-background/80 backdrop-blur-md z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleMenu}
              className="p-2 rounded-lg hover:bg-muted text-foreground/80 lg:hidden transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="font-display font-semibold text-lg lg:text-xl hidden sm:block">
              {navItems.find(i => location === i.href || (i.href !== "/" && location.startsWith(i.href)))?.label || "النظام"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2.5 rounded-full hover:bg-muted text-foreground/70 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
            </button>
            <div className="w-px h-6 bg-border mx-1"></div>
            <div className="flex items-center gap-3 pl-2">
              <div className="text-left hidden sm:block">
                <p className="text-sm font-semibold leading-none">أحمد محمد</p>
                <p className="text-xs text-muted-foreground mt-1">مدير النظام</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-emerald-400 flex items-center justify-center text-white shadow-md">
                أ
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 z-10 relative">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
