import React, { useState, useEffect } from 'react';
import { User, CartItem, OrderStatus, Order, OrderItem } from '../../types';
import { StorageService } from '../../services/storageService';
import { Button } from '../../components/Button';
import { Trash2 } from 'lucide-react';

interface CartProps {
  user: User;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigate: (view: string) => void;
}

export const Cart: React.FC<CartProps> = ({ 
  user, 
  cart, 
  onUpdateQuantity, 
  onRemoveItem, 
  onClearCart,
  onNavigate 
}) => {
  const [address, setAddress] = useState(user.address || '');
  const [paymentMethod, setPaymentMethod] = useState<'Pix' | 'Pagamento na Entrega'>('Pagamento na Entrega');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [distributorNames, setDistributorNames] = useState<{[key:string]: string}>({});

  useEffect(() => {
    // Fetch distributor names for display context if needed, or rely on product info
    // For now, simpler to fetch all users to map names if not in products
    const loadUsers = async () => {
        const users = await StorageService.getUsers();
        const distMap: any = {};
        users.forEach(u => distMap[u.id] = u.storeName || u.name);
        setDistributorNames(distMap);
    };
    loadUsers();
  }, []);

  const handleManualQuantityChange = (productId: string, value: string) => {
    const newQty = parseInt(value);
    if (!isNaN(newQty) && newQty >= 1) {
       const currentItem = cart.find(i => i.product.id === productId);
       if (currentItem) {
         const delta = newQty - currentItem.quantity;
         if (delta !== 0) onUpdateQuantity(productId, delta);
       }
    }
  };

  const total = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsSubmitting(true);

    try {
        const itemsByDistributor: {[key: string]: CartItem[]} = {};
        
        cart.forEach(item => {
          const distId = item.product.distributorId;
          if (!itemsByDistributor[distId]) itemsByDistributor[distId] = [];
          itemsByDistributor[distId].push(item);
        });

        const promises = Object.entries(itemsByDistributor).map(async ([distId, items]) => {
          const orderTotal = items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
          const distributorName = distributorNames[distId] || 'Distribuidora';

          const orderItems: OrderItem[] = items.map(item => ({
            productId: item.product.id,
            productName: item.product.name,
            productCode: item.product.code,
            quantity: item.quantity,
            price: item.product.price
          }));

          const newOrder: Order = {
            id: '', // DB Generated
            customerId: user.id,
            customerName: user.name,
            distributorId: distId,
            distributorName: distributorName,
            items: orderItems,
            total: orderTotal,
            status: OrderStatus.PENDING,
            createdAt: new Date().toISOString(),
            address,
            paymentMethod
          };

          return StorageService.createOrder(newOrder);
        });

        await Promise.all(promises);

        onClearCart();
        onNavigate('my_orders');
    } catch (error) {
        console.error('Checkout failed', error);
        alert('Erro ao finalizar pedido. Tente novamente.');
    } finally {
        setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-lg shadow-sm p-8">
        <h2 className="text-xl font-semibold text-slate-800 mb-2">Seu carrinho está vazio</h2>
        <p className="text-slate-500 mb-6">Adicione itens do catálogo para fazer um pedido.</p>
        <Button onClick={() => onNavigate('catalog')}>Ir para o Catálogo</Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Carrinho de Compras</h2>
        
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {cart.map((item) => (
            <div key={item.product.id} className="p-4 border-b border-slate-100 last:border-0 flex flex-col sm:flex-row gap-4">
              <div className="flex gap-4 flex-1">
                <div className="w-16 h-16 bg-slate-100 rounded-md overflow-hidden flex-shrink-0">
                  {item.product.imageUrl && (
                      <img src={item.product.imageUrl} className="w-full h-full object-cover" alt={item.product.name} />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {item.product.code && <span className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">{item.product.code}</span>}
                    <h3 className="font-medium text-slate-900 truncate pr-4">{item.product.name}</h3>
                  </div>
                  <p className="text-sm text-slate-500 mb-1">{item.product.category}</p>
                  <p className="text-sm font-medium text-blue-600">R$ {item.product.price.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-50">
                <div className="flex items-center border border-slate-200 rounded-md">
                  <button 
                    type="button"
                    onClick={() => onUpdateQuantity(item.product.id, -1)}
                    className="px-3 py-1 text-slate-600 hover:bg-slate-100 h-8 w-8 flex items-center justify-center"
                  >-</button>
                  <input 
                    type="number"
                    min="1"
                    className="w-12 text-center text-sm border-x border-slate-100 py-1 h-8 focus:outline-none"
                    value={item.quantity}
                    onChange={(e) => handleManualQuantityChange(item.product.id, e.target.value)}
                  />
                  <button 
                    type="button"
                    onClick={() => onUpdateQuantity(item.product.id, 1)}
                    className="px-3 py-1 text-slate-600 hover:bg-slate-100 h-8 w-8 flex items-center justify-center"
                  >+</button>
                </div>
                <button 
                  onClick={() => onRemoveItem(item.product.id)}
                  className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Section */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow-sm p-6 space-y-6 sticky top-6">
          <h3 className="text-lg font-bold text-slate-900">Resumo do Pedido</h3>
          
          <div className="space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({cart.length} itens)</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-slate-900 pt-4 border-t border-slate-100">
              <span>Total</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Endereço de Entrega</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border border-slate-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Forma de Pagamento</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full rounded-md border border-slate-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Pagamento na Entrega">Pagamento na Entrega</option>
                <option value="Pix">Pix</option>
              </select>
            </div>
          </div>

          <Button 
            className="w-full mt-4" 
            size="lg" 
            onClick={handleCheckout}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processando...' : 'Confirmar Pedido'}
          </Button>
        </div>
      </div>
    </div>
  );
};