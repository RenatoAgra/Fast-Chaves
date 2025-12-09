import React from 'react';
import { LogOut, ShoppingCart, Home, Package, Users, FileText } from 'lucide-react';
import { User, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: string) => void;
  cartCount?: number;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  user, 
  onLogout, 
  currentView, 
  onChangeView,
  cartCount = 0
}) => {
  if (!user) return <div className="min-h-screen bg-slate-50">{children}</div>;

  const getNavItems = () => {
    switch (user.role) {
      case UserRole.CHAVEIRO:
        return [
          { id: 'catalog', icon: Home, label: 'Catálogo' },
          { id: 'cart', icon: ShoppingCart, label: 'Carrinho', badge: cartCount },
          { id: 'my_orders', icon: Package, label: 'Pedidos' }
        ];
      case UserRole.DISTRIBUIDORA:
        return [
          { id: 'dashboard', icon: Home, label: 'Início' },
          { id: 'products', icon: Package, label: 'Produtos' },
          { id: 'orders', icon: FileText, label: 'Pedidos' }
        ];
      case UserRole.ADMIN:
        return [
          { id: 'admin_dashboard', icon: Home, label: 'Início' },
          { id: 'admin_users', icon: Users, label: 'Usuários' },
          { id: 'admin_orders', icon: FileText, label: 'Pedidos' }
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20 h-14">
        <div className="flex items-center gap-2">
          {/* Using a relative path for the logo. Ensure 'logo.png' is in your public directory */}
          <img src="/logo.png" alt="Fast Chaves" className="h-8 w-8 object-contain rounded-md" onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }} />
          <span className="font-bold text-lg text-blue-600">Fast Chaves</span>
        </div>
        <button onClick={onLogout} className="text-slate-500 hover:text-red-600 p-1">
          <LogOut size={20} />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 fixed inset-y-0 z-10">
        <div className="p-6 border-b border-slate-100 flex flex-col items-center text-center">
          <img src="/logo.png" alt="Fast Chaves" className="h-16 w-16 mb-3 object-contain rounded-lg" onError={(e) => {
             (e.target as HTMLImageElement).src = 'https://via.placeholder.com/64/2563eb/ffffff?text=FC';
          }} />
          <h1 className="text-xl font-bold text-blue-600 leading-tight">Fast Chaves</h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">{user.role}</p>
        </div>

        <div className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                currentView === item.id 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className="ml-auto bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="mb-4 px-4">
            <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30 pb-safe shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-16 pb-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === item.id ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              <div className="relative p-1">
                <item.icon size={24} strokeWidth={currentView === item.id ? 2.5 : 2} />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-white leading-none">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-h-screen flex flex-col">
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
          {children}
        </div>
      </main>
    </div>
  );
};