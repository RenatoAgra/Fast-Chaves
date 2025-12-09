export enum UserRole {
  CHAVEIRO = 'CHAVEIRO',
  DISTRIBUIDORA = 'DISTRIBUIDORA',
  ADMIN = 'ADMIN'
}

export enum OrderStatus {
  PENDING = 'Aguardando aprovação',
  APPROVED = 'Aprovado',
  SEPARATION = 'Em separação',
  DELIVERING = 'Saiu para entrega',
  DELIVERED = 'Entregue',
  CANCELLED = 'Cancelado',
  REJECTED = 'Recusado'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  storeName?: string; // For Chaveiro/Distribuidora
  cnpj?: string; // For Distribuidora
  address?: string;
  phone?: string;
  active: boolean;
}

export interface Product {
  id: string;
  distributorId: string;
  code: string; // Novo campo
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productCode?: string; // Opcional para manter compatibilidade histórica, mas idealmente preenchido
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  distributorId: string;
  distributorName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  address: string;
  paymentMethod: 'Pix' | 'Pagamento na Entrega';
  notes?: string;
}