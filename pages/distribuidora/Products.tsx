import React, { useState, useEffect } from 'react';
import { User, Product } from '../../types';
import { StorageService } from '../../services/storageService';
import { Button } from '../../components/Button';
import { Plus, Edit, Image as ImageIcon } from 'lucide-react';
import { CATEGORIES } from '../../constants';

interface ProductsProps {
  user: User;
}

export const DistributorProducts: React.FC<ProductsProps> = ({ user }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    refreshProducts();
  }, [user.id]);

  const refreshProducts = async () => {
    const allProducts = await StorageService.getProducts();
    setProducts(allProducts.filter(p => p.distributorId === user.id));
  };

  const handleEdit = (product?: Product) => {
    if (product) {
      setCurrentProduct(product);
    } else {
      setCurrentProduct({
        distributorId: user.id,
        category: CATEGORIES[0],
        stock: 0,
        price: 0,
        code: ''
      });
    }
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct.name || !currentProduct.price) return;
    setLoading(true);

    const productToSave: Product = {
      id: currentProduct.id || '', // Let DB handle ID generation if empty
      distributorId: user.id,
      code: currentProduct.code || 'S/N',
      name: currentProduct.name!,
      description: currentProduct.description || '',
      category: currentProduct.category || CATEGORIES[0],
      price: Number(currentProduct.price),
      stock: Number(currentProduct.stock),
      imageUrl: currentProduct.imageUrl
    };

    await StorageService.saveProduct(productToSave);
    setIsEditing(false);
    setLoading(false);
    refreshProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Meus Produtos</h2>
        <Button onClick={() => handleEdit()}>
          <Plus size={18} className="mr-2" />
          <span className="hidden sm:inline">Novo Produto</span>
          <span className="sm:hidden">Novo</span>
        </Button>
      </div>

      {isEditing ? (
        <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm max-w-2xl mx-auto">
          <h3 className="text-lg font-bold mb-4">{currentProduct.id ? 'Editar Produto' : 'Novo Produto'}</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div className="md:col-span-1">
                <label className="block text-sm font-medium text-slate-700">Código</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: YAL-01"
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  value={currentProduct.code || ''}
                  onChange={e => setCurrentProduct({...currentProduct, code: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Nome do Produto</label>
                <input
                  type="text"
                  required
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  value={currentProduct.name || ''}
                  onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Categoria</label>
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  value={currentProduct.category}
                  onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  value={currentProduct.price || ''}
                  onChange={e => setCurrentProduct({...currentProduct, price: parseFloat(e.target.value)})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Estoque</label>
                <input
                  type="number"
                  required
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  value={currentProduct.stock || ''}
                  onChange={e => setCurrentProduct({...currentProduct, stock: parseInt(e.target.value)})}
                />
              </div>
              <div>
                 <label className="block text-sm font-medium text-slate-700">URL da Imagem</label>
                 <input
                  type="text"
                  placeholder="https://..."
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  value={currentProduct.imageUrl || ''}
                  onChange={e => setCurrentProduct({...currentProduct, imageUrl: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Descrição</label>
              <textarea
                className="mt-1 w-full rounded-md border border-slate-300 p-2"
                rows={3}
                value={currentProduct.description || ''}
                onChange={e => setCurrentProduct({...currentProduct, description: e.target.value})}
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
              <Button type="submit" disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</Button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Cód</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Produto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Preço</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Estoque</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {products.map(product => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-600">{product.code}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 bg-slate-100 rounded-md flex items-center justify-center overflow-hidden">
                           {product.imageUrl ? <img src={product.imageUrl} alt="" className="h-full w-full object-cover"/> : <ImageIcon size={20} className="text-slate-400"/>}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{product.name}</div>
                          <div className="text-xs text-slate-500 truncate max-w-[200px]">{product.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{product.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">R$ {product.price.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{product.stock}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleEdit(product)} className="text-blue-600 hover:text-blue-900">
                        <Edit size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      Nenhum produto cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
             {products.map(product => (
               <div key={product.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 flex gap-4">
                  <div className="h-20 w-20 flex-shrink-0 bg-slate-100 rounded-md overflow-hidden flex items-center justify-center">
                     {product.imageUrl ? (
                       <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover"/>
                     ) : (
                       <ImageIcon size={24} className="text-slate-400"/>
                     )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                     <div>
                       <div className="flex justify-between items-start">
                          <div>
                            {product.code && <span className="text-xs font-mono text-slate-500 block">{product.code}</span>}
                            <h3 className="text-sm font-bold text-slate-900 truncate pr-2">{product.name}</h3>
                          </div>
                          <button onClick={() => handleEdit(product)} className="text-blue-600 p-1">
                            <Edit size={16} />
                          </button>
                       </div>
                       <p className="text-xs text-slate-500 mb-1">{product.category}</p>
                     </div>
                     <div className="flex justify-between items-center mt-2">
                        <span className="font-bold text-slate-900">R$ {product.price.toFixed(2)}</span>
                        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">Qtd: {product.stock}</span>
                     </div>
                  </div>
               </div>
             ))}
             {products.length === 0 && <div className="text-center text-slate-500 py-8">Nenhum produto cadastrado.</div>}
          </div>
        </>
      )}
    </div>
  );
};