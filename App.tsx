import React, { useState, useEffect } from 'react';
import { User, UserRole, CartItem, Product } from './types';
import { Auth } from './pages/Auth';
import { Layout } from './components/Layout';
import { Catalog } from './pages/chaveiro/Catalog';
import { Cart } from './pages/chaveiro/Cart';
import { Orders } from './pages/chaveiro/Orders';
import { DistributorDashboard } from './pages/distribuidora/Dashboard';
import { DistributorProducts } from './pages/distribuidora/Products';
import { DistributorOrders } from './pages/distribuidora/Orders';
import { AdminDashboard } from './pages/admin/Dashboard';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('catalog');
  const [cart, setCart] = useState<CartItem[]>([]);

  // Cart Logic (only for Chaveiro)
  const addToCart = (product: Product, quantity: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    // Visual feedback usually goes here
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  // Routing Logic
  useEffect(() => {
    if (user) {
      // Set default view based on role
      if (user.role === UserRole.CHAVEIRO) setCurrentView('catalog');
      if (user.role === UserRole.DISTRIBUIDORA) setCurrentView('dashboard');
      if (user.role === UserRole.ADMIN) setCurrentView('admin_dashboard');
    }
  }, [user]);

  const renderContent = () => {
    if (!user) return <Auth onLogin={setUser} />;

    switch (currentView) {
      // Chaveiro Views
      case 'catalog':
        return <Catalog onAddToCart={addToCart} />;
      case 'cart':
        return (
          <Cart 
            user={user} 
            cart={cart} 
            onUpdateQuantity={updateCartQuantity} 
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
            onNavigate={setCurrentView}
          />
        );
      case 'my_orders':
        return <Orders user={user} />;
      
      // Distribuidora Views
      case 'dashboard':
        return <DistributorDashboard user={user} />;
      case 'products':
        return <DistributorProducts user={user} />;
      case 'orders':
        return <DistributorOrders user={user} />;

      // Admin Views
      case 'admin_dashboard':
      case 'admin_users':
      case 'admin_orders':
        return <AdminDashboard />;
        
      default:
        return <div>Página não encontrada</div>;
    }
  };

  return (
    <Layout 
      user={user} 
      onLogout={() => { setUser(null); setCart([]); }} 
      currentView={currentView}
      onChangeView={setCurrentView}
      cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
