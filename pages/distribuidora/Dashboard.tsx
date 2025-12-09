import React, { useEffect, useState } from 'react';
import { User, Order, OrderStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { ShoppingBag, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

interface DashboardProps {
  user: User;
}

export const DistributorDashboard: React.FC<DashboardProps> = ({ user }) => {
  const [stats, setStats] = useState({
    pending: 0,
    totalOrders: 0,
    revenue: 0,
    completed: 0
  });

  useEffect(() => {
    const loadStats = async () => {
        const allOrders = await StorageService.getOrders();
        const orders = allOrders.filter(o => o.distributorId === user.id);
        
        setStats({
          totalOrders: orders.length,
          pending: orders.filter(o => o.status === OrderStatus.PENDING).length,
          revenue: orders.filter(o => o.status !== OrderStatus.CANCELLED && o.status !== OrderStatus.REJECTED).reduce((acc, curr) => acc + curr.total, 0),
          completed: orders.filter(o => o.status === OrderStatus.DELIVERED).length
        });
    };
    loadStats();
  }, [user.id]);

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Painel da Distribuidora</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Pedidos Pendentes" 
          value={stats.pending} 
          icon={AlertCircle} 
          color="bg-yellow-500" 
        />
        <StatCard 
          title="Total de Pedidos" 
          value={stats.totalOrders} 
          icon={ShoppingBag} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Faturamento Est." 
          value={`R$ ${stats.revenue.toFixed(2)}`} 
          icon={TrendingUp} 
          color="bg-green-500" 
        />
        <StatCard 
          title="Entregues" 
          value={stats.completed} 
          icon={CheckCircle} 
          color="bg-purple-500" 
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Bem-vindo, {user.storeName}</h3>
        <p className="text-slate-600">
          Use o menu lateral para gerenciar seus produtos ou visualizar e processar os pedidos recebidos.
          Mantenha seu status de entrega atualizado para que os chaveiros possam acompanhar o progresso.
        </p>
      </div>
    </div>
  );
};