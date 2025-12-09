import React, { useState, useEffect } from 'react';
import { User, Order, OrderStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { ChevronDown, ChevronUp, Package, Loader } from 'lucide-react';

interface OrdersProps {
  user: User;
}

const statusColors: Record<string, string> = {
  [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
  [OrderStatus.APPROVED]: 'bg-blue-100 text-blue-800',
  [OrderStatus.SEPARATION]: 'bg-purple-100 text-purple-800',
  [OrderStatus.DELIVERING]: 'bg-orange-100 text-orange-800',
  [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
  [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
  [OrderStatus.REJECTED]: 'bg-red-100 text-red-800',
};

export const Orders: React.FC<OrdersProps> = ({ user }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
        setLoading(true);
        const allOrders = await StorageService.getOrders();
        // Filter for current user
        setOrders(allOrders.filter(o => o.customerId === user.id));
        setLoading(false);
    };
    fetchOrders();
  }, [user.id]);

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  if (loading) {
      return (
          <div className="flex justify-center py-12">
              <Loader className="animate-spin text-blue-600" />
          </div>
      );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-white rounded-lg shadow-sm">
        <Package size={48} className="mb-4 text-slate-300" />
        <p>Você ainda não fez nenhum pedido.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Meus Pedidos</h2>
      
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <div 
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
              onClick={() => toggleExpand(order.id)}
            >
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
                <span className="font-mono font-medium text-slate-500 text-xs md:text-sm truncate max-w-[100px]">#{order.id.slice(0,8)}</span>
                <span className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</span>
                <div className="font-medium text-slate-900">{order.distributorName}</div>
                <div className="font-bold text-blue-600">R$ {order.total.toFixed(2)}</div>
              </div>
              
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || 'bg-slate-100'}`}>
                  {order.status}
                </span>
                {expandedOrder === order.id ? <ChevronUp size={20} className="text-slate-400"/> : <ChevronDown size={20} className="text-slate-400"/>}
              </div>
            </div>

            {expandedOrder === order.id && (
              <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Itens do Pedido</h4>
                    <ul className="space-y-1">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between text-slate-600">
                          <span>{item.quantity}x {item.productName}</span>
                          <span>R$ {(item.price * item.quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Detalhes da Entrega</h4>
                    <p className="text-slate-600 mb-1"><span className="font-medium">Endereço:</span> {order.address}</p>
                    <p className="text-slate-600 mb-1"><span className="font-medium">Pagamento:</span> {order.paymentMethod}</p>
                    {order.notes && (
                      <p className="text-slate-600 mt-2 p-2 bg-yellow-50 border border-yellow-100 rounded text-xs">
                        <span className="font-bold">Observação da Distribuidora:</span> {order.notes}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};