import React, { useState, useEffect } from 'react';
import { StorageService } from '../../services/storageService';
import { Product } from '../../types';
import { Button } from '../../components/Button';
import { Search, ShoppingCart, Loader } from 'lucide-react';
import { CATEGORIES } from '../../constants';

interface CatalogProps {
  onAddToCart: (product: Product, quantity: number) => void;
}

export const Catalog: React.FC<CatalogProps> = ({ onAddToCart }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [quantities, setQuantities] = useState<{[key: string]: number}>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await StorageService.getProducts();
      setProducts(data);
      setLoading(false);
    };
    loadData();
  }, []);

  const filteredProducts = products.filter(p => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(term) || (p.code && p.code.toLowerCase().includes(term));
    const matchesCategory = selectedCategory ? p.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const handleQuantityChange = (id: string, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta)
    }));
  };

  const handleManualQuantityChange = (id: string, value: string) => {
    const qty = parseInt(value);
    if (!isNaN(qty) && qty >= 1) {
      setQuantities(prev => ({
        ...prev,
        [id]: qty
      }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800">Catálogo de Materiais</h2>
        
        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por nome ou código..."
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-auto"
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
          >
            <option value="">Todas Categorias</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col">
            <div className="h-48 bg-slate-100 flex items-center justify-center overflow-hidden relative">
               {product.imageUrl ? (
                 <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
               ) : (
                 <span className="text-slate-400">Sem Imagem</span>
               )}
            </div>
            <div className="p-4 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-2">
                <span className="inline-block px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                  {product.category}
                </span>
                <span className="text-sm text-slate-500">Estoque: {product.stock}</span>
              </div>
              
              {product.code && (
                <span className="text-xs font-mono font-bold text-slate-500 mb-1 block">CÓD: {product.code}</span>
              )}

              <h3 className="font-bold text-lg text-slate-900 mb-1">{product.name}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2 flex-1">{product.description}</p>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                <span className="text-xl font-bold text-slate-900">
                  R$ {product.price.toFixed(2)}
                </span>
                
                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-slate-200 rounded-md bg-white">
                    <button 
                      type="button"
                      className="px-2 py-1 text-slate-600 hover:bg-slate-100 h-8 w-8 flex items-center justify-center"
                      onClick={() => handleQuantityChange(product.id, -1)}
                    >-</button>
                    <input 
                      type="number"
                      min="1"
                      className="w-10 text-center text-sm border-x border-slate-100 py-1 h-8 focus:outline-none"
                      value={quantities[product.id] || 1}
                      onChange={(e) => handleManualQuantityChange(product.id, e.target.value)}
                    />
                    <button 
                      type="button"
                      className="px-2 py-1 text-slate-600 hover:bg-slate-100 h-8 w-8 flex items-center justify-center"
                      onClick={() => handleQuantityChange(product.id, 1)}
                    >+</button>
                  </div>
                  
                  <Button 
                    size="sm" 
                    onClick={() => {
                      onAddToCart(product, quantities[product.id] || 1);
                      setQuantities(prev => ({ ...prev, [product.id]: 1 }));
                    }}
                  >
                    <ShoppingCart size={16} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredProducts.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500">
                Nenhum produto encontrado.
            </div>
        )}
      </div>
    </div>
  );
};