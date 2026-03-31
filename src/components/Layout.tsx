import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Settings, 
  LogOut, 
  Sun, 
  Moon,
  Menu,
  X,
  Languages
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage, Language } from '../context/LanguageContext';
import { auth } from '../firebase';
import { cn } from '../lib/utils';

const Layout: React.FC = () => {
  const { isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t, isRTL } = useLanguage();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { name: t('dashboard'), path: '/', icon: LayoutDashboard, adminOnly: true },
    { name: t('products'), path: '/products', icon: Package, adminOnly: false },
    { name: t('sales'), path: '/sales', icon: ShoppingCart, adminOnly: false },
    { name: t('reports'), path: '/reports', icon: BarChart3, adminOnly: false },
    { name: t('settings'), path: '/settings', icon: Settings, adminOnly: false },
  ];

  const filteredNavItems = navItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <div className={cn("min-h-screen bg-background text-foreground flex flex-col md:flex-row", isRTL && "font-arabic")}>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col w-64 bg-card border-border p-4",
        isRTL ? "border-l" : "border-r"
      )}>
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">M</div>
          <h1 className="text-xl font-bold tracking-tight">MiniMarket Pro</h1>
        </div>

        <nav className="flex-1 space-y-1">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-4 border-t border-border space-y-2">
          <div className="flex items-center gap-2 px-3 py-2">
            <Languages size={18} className="text-muted-foreground" />
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-sm outline-none cursor-pointer hover:text-primary transition-colors"
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="fr">Français</option>
            </select>
          </div>
          <button 
            onClick={toggleTheme}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            <span>{theme === 'light' ? t('dark') : t('light')}</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-md hover:bg-destructive/10 text-destructive transition-colors"
          >
            <LogOut size={20} />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-3 bg-card border-b border-border sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-sm">M</div>
          <h1 className="text-base font-bold">MiniMarket</h1>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="bg-transparent text-xs outline-none"
          >
            // <option value="en">EN</option>
            // <option value="ar">AR</option>
            // <option value="fr">FR</option>
          </select>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
          <div className={cn(
            "fixed inset-y-0 w-64 bg-card p-6 shadow-xl flex flex-col",
            isRTL ? "left-0" : "right-0"
          )}>
            <div className="flex justify-end mb-8">
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <nav className="flex-1 space-y-4">
              {filteredNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon size={20} />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>
            <div className="pt-4 border-t border-border space-y-4">
              <button 
                onClick={toggleTheme}
                className="flex items-center gap-3 px-3 py-2 w-full rounded-md hover:bg-accent"
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                <span>{theme === 'light' ? t('dark') : t('light')}</span>
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-destructive"
              >
                <LogOut size={20} />
                <span>{t('logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-3 md:p-8 overflow-auto pb-20 md:pb-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex justify-around p-1 z-40 shadow-lg">
        {filteredNavItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-0.5 p-2 rounded-md flex-1",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
          >
            <item.icon size={18} />
            <span className="text-[9px] font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
