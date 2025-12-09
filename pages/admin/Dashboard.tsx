import React, { useState, useEffect } from 'react';
import { User, Order, UserRole, OrderStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { Button } from '../../components/Button';
import { Users, FileText, Ban, CheckCircle } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [view, setView] = useState<'users' | 'orders' | 'dashboard'>('dashboard');

  const loadData = async () => {
    const u = await StorageService.getUsers();
    setUsers(u);
    const o = await StorageService.getOrders();
    setOrders(o);
  };

  useEffect(() => {
    loadData();
  }, [view]);

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    await StorageService.toggleUserStatus(userId, currentStatus);
    loadData();
  };

  const DashboardOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-full text-blue-600"><Users size={24} /></div>
            <div>
              <p className="text-sm text-slate-500">Chaveiros</p>
              <p className="text-2xl font-bold">{users.filter(u => u.role === UserRole.CHAVEIRO).length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-purple-100 rounded-full text-purple-600"><Users size={24} /></div>
            <div>
              <p className="text-sm text-slate-500">Distribuidoras</p>
              <p className="text-2xl font-bold">{users.filter(u => u.role === UserRole.DISTRIBUIDORA).length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <div className="flex items-center gap-4">
             <div className="p-3 bg-green-100 rounded-full text-green-600"><FileText size={24} /></div>
            <div>
              <p className="text-sm text-slate-500">Total Pedidos</p>
              <p className="text-2xl font-bold">{orders.length}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <Button onClick={() => setView('users')} variant="secondary" className="w-full sm:w-auto">Gerenciar Usuários</Button>
        <Button onClick={() => setView('orders')} variant="secondary" className="w-full sm:w-auto">Ver Todos Pedidos</Button>
      </div>
    </div>
  );

  const UserList = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold">Gerenciar Usuários</h3>
        <Button size="sm" variant="outline" onClick={() => setView('dashboard')}>Voltar</Button>
      </div>
      
      {/* Desktop Table */}
      <div className="hidden md:block bg-white shadow-sm rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Nome/Empresa</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tipo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.filter(u => u.role !== UserRole.ADMIN).map(user => (
              <tr key={user.id}>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-slate-900">{user.storeName || user.name}</div>
                  {user.storeName && <div className="text-xs text-slate-500">{user.name}</div>}
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">{user.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${user.role === UserRole.DISTRIBUIDORA ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                   <span className={`px-2 py-1 text-xs rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {user.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => toggleUserStatus(user.id, user.active)}
                    className={`${user.active ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                  >
                    {user.active ? <Ban size={18} /> : <CheckCircle size={18} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {users.filter(u => u.role !== UserRole.ADMIN).map(user => (
          <div key={user.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-slate-900">{user.storeName || user.name}</h4>
                {user.storeName && <p className="text-xs text-slate-500">{user.name}</p>}
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${user.role === UserRole.DISTRIBUIDORA ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                {user.role}
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-3">{user.email}</p>
            <div className="flex justify-between items-center pt-3 border-t border-slate-50">
              <span className={`text-xs font-medium ${user.active ? 'text-green-600' : 'text-red-600'}`}>
                {user.active ? 'Ativo' : 'Inativo'}
              </span>
              <button onClick={() => toggleUserStatus(user.id, user.active)} className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">
                 {user.active ? <><Ban size={14}/> Desativar</> : <><CheckCircle size={14}/> Ativar</>}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const OrderList = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold">Todos os Pedidos</h3>
        <Button size="sm" variant="outline" onClick={() => setView('dashboard')}>Voltar</Button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white shadow-sm rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Fornecedor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Valor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orders.map(order => (
              <tr key={order.id}>
                <td className="px-6 py-4 text-sm font-mono text-slate-500">#{order.id.slice(0,8)}</td>
                <td className="px-6 py-4 text-sm text-slate-900">{order.customerName}</td>
                <td className="px-6 py-4 text-sm text-slate-900">{order.distributorName}</td>
                <td className="px-6 py-4 text-sm text-slate-900">R$ {order.total.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {orders.map(order => (
          <div key={order.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
             <div className="flex justify-between items-center mb-2">
                <span className="font-mono text-sm text-slate-500">#{order.id.slice(0,8)}</span>
                <span className="text-xs px-2 py-1 bg-slate-100 rounded-full">{order.status}</span>
             </div>
             <div className="text-sm mb-1">
                <span className="text-slate-500">De:</span> <span className="font-medium text-slate-900">{order.customerName}</span>
             </div>
             <div className="text-sm mb-2">
                <span className="text-slate-500">Para:</span> <span className="font-medium text-slate-900">{order.distributorName}</span>
             </div>
             <div className="pt-2 border-t border-slate-50 text-right">
                <span className="font-bold text-blue-600">R$ {order.total.toFixed(2)}</span>
             </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Administração</h2>
      {view === 'dashboard' && <DashboardOverview />}
      {view === 'users' && <UserList />}
      {view === 'orders' && <OrderList />}
    </div>
  );
};