import React, { useState } from 'react';
import { StorageService } from '../services/storageService';
import { User, UserRole } from '../types';
import { Button } from '../components/Button';
import { ShoppingCart, Truck } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CHAVEIRO);
  const [cnpj, setCnpj] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (isLogin) {
        const user = await StorageService.login(email, password);
        if (user) {
          onLogin(user);
        }
      } else {
        // Register
        const newUser: User = {
          id: '', // Will be set by Supabase
          name,
          email,
          role,
          address,
          phone,
          storeName: role !== UserRole.ADMIN ? storeName : undefined,
          cnpj: role === UserRole.DISTRIBUIDORA ? cnpj : undefined,
          active: true
        };

        const registeredUser = await StorageService.register(newUser, password);
        if (registeredUser) {
           // If registration returns a user, check if we can auto-login or if email check is needed
           // Currently register service throws if email check is needed, so here we assume success
           onLogin(registeredUser);
        }
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.message || 'Ocorreu um erro.';
      
      // Check for success-like messages (hacky but effective for simple flow)
      if (msg.includes('Cadastro realizado') || msg.includes('verifique seu email')) {
         setSuccessMsg(msg);
         setIsLogin(true); // Switch to login screen
      } else {
         setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-6 md:p-8">
        <div className="text-center mb-8 flex flex-col items-center">
          {/* Logo Section */}
          <div className="mb-4">
             <img 
               src="/logo.png" 
               alt="Fast Chaves" 
               className="h-24 w-auto object-contain"
               onError={(e) => {
                 (e.target as HTMLImageElement).style.display = 'none';
               }} 
             />
             <div className="h-20 w-20 hidden items-center justify-center text-blue-600 font-bold text-xl">FC</div>
          </div>
          
          <h1 className="text-3xl font-extrabold text-blue-600 tracking-tight">FAST <span className="text-slate-700">CHAVES</span></h1>
          <p className="text-slate-500 mt-2">
            {isLogin ? 'Faça login para acessar' : 'Crie sua conta gratuita'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm border border-red-100">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-md text-sm border border-blue-100">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Qual é o seu perfil?</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.CHAVEIRO)}
                    className={`p-3 rounded-lg border-2 text-sm flex flex-col items-center justify-center gap-2 transition-all h-24 ${
                      role === UserRole.CHAVEIRO 
                        ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-500' 
                        : 'border-slate-200 text-slate-500 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    <ShoppingCart size={24} />
                    <div className="text-center leading-tight">
                      <span className="block font-bold">SOU CHAVEIRO</span>
                      <span className="text-[10px] opacity-80">Quero comprar materiais</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole(UserRole.DISTRIBUIDORA)}
                    className={`p-3 rounded-lg border-2 text-sm flex flex-col items-center justify-center gap-2 transition-all h-24 ${
                      role === UserRole.DISTRIBUIDORA 
                        ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-500' 
                        : 'border-slate-200 text-slate-500 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    <Truck size={24} />
                    <div className="text-center leading-tight">
                      <span className="block font-bold">SOU DISTRIBUIDOR</span>
                      <span className="text-[10px] opacity-80">Quero vender materiais</span>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Nome Completo</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>

              {(role === UserRole.CHAVEIRO || role === UserRole.DISTRIBUIDORA) && (
                <div>
                  <label className="block text-sm font-medium text-slate-700">Nome da Loja/Empresa</label>
                  <input
                    type="text"
                    required
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    value={storeName}
                    onChange={e => setStoreName(e.target.value)}
                  />
                </div>
              )}

              {role === UserRole.DISTRIBUIDORA && (
                <div>
                  <label className="block text-sm font-medium text-slate-700">CNPJ</label>
                  <input
                    type="text"
                    required
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    value={cnpj}
                    onChange={e => setCnpj(e.target.value)}
                  />
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700">Telefone</label>
                    <input
                      type="tel"
                      required
                      placeholder="(99) 99999-9999"
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Endereço</label>
                    <input
                      type="text"
                      required
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                    />
                  </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700">E-mail</label>
            <input
              type="email"
              required
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Senha</label>
            <input
              type="password"
              required
              minLength={6}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            {!isLogin && <p className="text-xs text-slate-500 mt-1">Mínimo 6 caracteres</p>}
          </div>

          <Button 
            type="submit" 
            className="w-full font-bold bg-blue-600 hover:bg-blue-700"
            disabled={isLoading}
          >
            {isLoading ? 'Carregando...' : (isLogin ? 'ENTRAR' : 'CADASTRAR')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccessMsg('');
            }}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Faça login'}
          </button>
        </div>
      </div>
    </div>
  );
};