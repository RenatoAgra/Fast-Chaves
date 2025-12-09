import React, { useState, useEffect } from 'react';
import { User, Order, OrderStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { Button } from '../../components/Button';
import { Check, X } from 'lucide-react';

interface DistributorOrdersProps {
  user: User;
}

export const DistributorOrders: React.FC<DistributorOrdersProps> = ({ user }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    refreshOrders();
  }, [user.id]);

  const refreshOrders = async () => {
    const all = await StorageService.getOrders();
    setOrders(all.filter(o => o.distributorId === user.id));
  };

  const handleUpdateStatus = async (order: Order, newStatus: OrderStatus, addNote: boolean = false) => {
    const updatedOrder = {
      ...order,
      status: newStatus,
      notes: addNote && notes ? notes : order.notes
    };
    await StorageService.updateOrder(updatedOrder);
    setNotes('');
    refreshOrders();
  };

  // Helper to determine next logical status
  const getNextActions = (order: Order) => {
    switch(order.status) {
      case OrderStatus.PENDING:
        return (
          <div className="flex gap-2">
            <Button size="sm" variant="danger" onClick={() => handleUpdateStatus(order, OrderStatus.REJECTED)}>
              Recusar
            </Button>
            <Button size="sm" onClick={() => handleUpdateStatus(order, OrderStatus.APPROVED)}>
              Aceitar
            </Button>
          </div>
        );
      case OrderStatus.APPROVED:
        return (
           <Button size="sm" onClick={() => handleUpdateStatus(order, OrderStatus.SEPARATION)}>
             Iniciar Separação
           </Button>
        );
      case OrderStatus.SEPARATION:
        return (
          <div className="space-y-2">
            <input 
              type="text" 
              placeholder="Obs (Ex: Motoboy João)" 
              className="w-full text-xs border p-1 rounded"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
            <Button size="sm" onClick={() => handleUpdateStatus(order, OrderStatus.DELIVERING, true)}>
              Despachar Entrega
            </Button>
          </div>
        );
      case OrderStatus.DELIVERING:
        return (
          <Button size="sm" onClick={() => handleUpdateStatus(order, OrderStatus.DELIVERED)}>
            Marcar Entregue
          </Button>
        );
      default:
        return <span className="text-xs text-slate-500">Concluído</span>;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Gerenciar Pedidos</h2>

      <div className="grid grid-cols-1 gap-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-lg shadow-sm border border-slate-100 p-4">
            <div className="flex flex-col md:flex-row justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-lg">#{order.id.slice(0,8)}</span>
                  <span className={`text-xs px-2 py-1 rounded-full bg-slate-100 font-medium`}>{order.status}</span>
                </div>
                <p className="text-sm text-slate-600">Cliente: <span className="font-semibold">{order.customerName}</span></p>
                <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right mt-2 md:mt-0">
                <p className="text-xl font-bold text-blue-600">R$ {order.total.toFixed(2)}</p>
                <p className="text-xs text-slate-500">{order.paymentMethod}</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 mb-4">
               <details>
                 <summary className="text-sm text-blue-600 cursor-pointer mb-2">Ver Itens ({order.items.length}) e Endereço</summary>
                 <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-md">
                   <p className="font-medium mb-2">Endereço de Entrega:</p>
                   <p className="mb-3">{order.address}</p>
                   <p className="font-medium mb-2">Itens:</p>
                   <ul className="list-disc pl-4">
                     {order.items.map((item, idx) => (
                       <li key={idx}>{item.quantity}x {item.productName}</li>
                     ))}
                   </ul>
                 </div>
               </details>
            </div>

            <div className="flex justify-end items-center bg-slate-50 p-3 rounded-md">
              <span className="text-sm font-medium mr-3 text-slate-700">Ações:</span>
              {getNextActions(order)}
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-10 text-slate-500 bg-white rounded-lg">
            Nenhum pedido recebido ainda.
          </div>
        )}
      </div>
    </div>
  );
};