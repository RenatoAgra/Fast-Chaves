import { Product, User, UserRole, Order, OrderStatus } from './types';

export const CATEGORIES = ['Chaves', 'Fechaduras', 'Cadeados', 'Controles', 'Acessórios', 'Máquinas'];

export const INITIAL_USERS: User[] = [
  {
    id: 'admin1',
    name: 'Administrador',
    email: 'admin@sistema.com',
    role: UserRole.ADMIN,
    active: true,
  },
  {
    id: 'dist1',
    name: 'Distribuidora Central',
    email: 'dist@sistema.com',
    storeName: 'Central das Chaves Ltda',
    cnpj: '12.345.678/0001-90',
    address: 'Av. Industrial, 1000',
    role: UserRole.DISTRIBUIDORA,
    active: true,
  },
  {
    id: 'chav1',
    name: 'João da Silva',
    email: 'chaveiro@sistema.com',
    storeName: 'Chaveiro Rápido',
    address: 'Rua do Comércio, 50',
    role: UserRole.CHAVEIRO,
    active: true,
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    distributorId: 'dist1',
    code: 'YAL-100',
    name: 'Chave Yale Latão',
    description: 'Chave virgem modelo Yale padrão',
    category: 'Chaves',
    price: 2.50,
    stock: 1000,
    imageUrl: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: 'p2',
    distributorId: 'dist1',
    code: 'FEC-550',
    name: 'Fechadura Externa Inox',
    description: 'Fechadura de alta segurança para portas externas',
    category: 'Fechaduras',
    price: 89.90,
    stock: 50,
    imageUrl: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: 'p3',
    distributorId: 'dist1',
    code: 'PPA-433',
    name: 'Controle Portão 433mhz',
    description: 'Controle remoto universal',
    category: 'Controles',
    price: 25.00,
    stock: 200,
    imageUrl: 'https://picsum.photos/200/200?random=3'
  }
];