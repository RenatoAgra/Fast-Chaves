import { supabase } from '../lib/supabase';
import { User, Product, Order, UserRole, OrderItem } from '../types';

// Helper to map DB snake_case to App camelCase
const mapProfileToUser = (profile: any): User => ({
  id: profile.id,
  name: profile.name,
  email: profile.email,
  role: profile.role as UserRole,
  storeName: profile.store_name,
  cnpj: profile.cnpj,
  address: profile.address,
  phone: profile.phone,
  active: profile.active
});

const mapProductFromDB = (p: any): Product => ({
  id: p.id,
  distributorId: p.distributor_id,
  code: p.code,
  name: p.name,
  description: p.description,
  category: p.category,
  price: p.price,
  stock: p.stock,
  imageUrl: p.image_url
});

const mapOrderFromDB = (o: any): Order => ({
  id: o.id,
  customerId: o.customer_id,
  customerName: o.customer_name,
  distributorId: o.distributor_id,
  distributorName: o.distributor_name,
  total: o.total,
  status: o.status,
  createdAt: o.created_at,
  address: o.address,
  paymentMethod: o.payment_method,
  notes: o.notes,
  items: o.order_items ? o.order_items.map((i: any) => ({
    productId: i.product_id,
    productName: i.product_name,
    productCode: i.product_code,
    quantity: i.quantity,
    price: i.price
  })) : []
});

export const StorageService = {
  // Auth
  login: async (email: string, password: string): Promise<User | null> => {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      console.error('Login Supabase Error:', authError);
      if (authError.message.includes('Email not confirmed')) {
        throw new Error('Email não confirmado. Por favor, verifique sua caixa de entrada.');
      }
      if (authError.message.includes('Invalid login')) {
        throw new Error('Email ou senha incorretos.');
      }
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error('Erro desconhecido na autenticação.');
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      console.error('Profile Fetch Error:', profileError);
      throw new Error('Erro ao carregar perfil do usuário.');
    }

    if (!profile) {
       throw new Error('Perfil não encontrado.');
    }

    if (!profile.active) {
      throw new Error('Usuário desativado pelo administrador.');
    }

    return mapProfileToUser(profile);
  },

  register: async (user: User, password: string): Promise<User | null> => {
    // 1. Create Auth User
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: user.email,
      password: password,
      options: {
        data: {
          name: user.name,
          role: user.role
        }
      }
    });

    if (authError) {
      console.error('Register Auth Error:', authError);
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error('Erro ao criar usuário no sistema.');
    }

    // 2. Upsert Profile (Safely create or update profile)
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: authData.user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        store_name: user.storeName,
        cnpj: user.cnpj,
        address: user.address,
        phone: user.phone,
        active: true
      });

    if (profileError) {
      console.error('Register Profile Error:', profileError);
      throw new Error('Erro ao salvar dados do perfil: ' + profileError.message);
    }

    // Check if session is null (Means Email Confirmation is required)
    if (authData.user && !authData.session) {
      throw new Error('Cadastro realizado com sucesso! Por favor, verifique seu email para confirmar a conta antes de entrar.');
    }

    return { ...user, id: authData.user.id };
  },

  logout: async () => {
    await supabase.auth.signOut();
  },

  // Users
  getUsers: async (): Promise<User[]> => {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) return [];
    return data.map(mapProfileToUser);
  },

  toggleUserStatus: async (userId: string, currentStatus: boolean) => {
    await supabase
      .from('profiles')
      .update({ active: !currentStatus })
      .eq('id', userId);
  },

  // Products
  getProducts: async (): Promise<Product[]> => {
    const { data, error } = await supabase.from('products').select('*');
    if (error) return [];
    return data.map(mapProductFromDB);
  },

  saveProduct: async (product: Product) => {
    const dbProduct = {
      distributor_id: product.distributorId,
      code: product.code,
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image_url: product.imageUrl
    };

    if (product.id && product.id.length > 10) { 
      const { error } = await supabase
        .from('products')
        .update(dbProduct)
        .eq('id', product.id);
    } else {
      await supabase.from('products').insert(dbProduct);
    }
  },

  // Orders
  getOrders: async (): Promise<Order[]> => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error(error);
      return [];
    }
    return data.map(mapOrderFromDB);
  },

  createOrder: async (order: Order) => {
    // 1. Insert Order
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_id: order.customerId,
        customer_name: order.customerName,
        distributor_id: order.distributorId,
        distributor_name: order.distributorName,
        total: order.total,
        status: order.status,
        address: order.address,
        payment_method: order.paymentMethod
      })
      .select()
      .single();

    if (orderError || !orderData) {
      console.error('Order creation failed', orderError);
      throw new Error('Erro ao criar pedido');
    }

    // 2. Insert Items
    const itemsToInsert = order.items.map(item => ({
      order_id: orderData.id,
      product_id: item.productId,
      product_name: item.productName,
      product_code: item.productCode,
      quantity: item.quantity,
      price: item.price
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(itemsToInsert);
    if (itemsError) {
        console.error('Order items failed', itemsError);
        throw new Error('Erro ao inserir itens do pedido');
    }
  },

  updateOrder: async (order: Order) => {
    await supabase
      .from('orders')
      .update({
        status: order.status,
        notes: order.notes
      })
      .eq('id', order.id);
  }
};