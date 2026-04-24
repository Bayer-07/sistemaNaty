import axios from 'axios';
import { User, Product, Purchase, PurchaseLog, AppConfig, PixQrRequest, PixQrResponse } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User Services
export const userService = {
  createUser: (user: User) => api.post<User>('/users', user),
  getUserById: (id: number) => api.get<User>(`/users/${id}`),
  getUserByPhone: (phone: string) => api.get<User>(`/users/phone/${phone}`),
  getAllUsers: () => api.get<User[]>('/users'),
  updateUser: (id: number, user: User) => api.put<User>(`/users/${id}`, user),
  deleteUser: (id: number) => api.delete(`/users/${id}`),
};

// Product Services
export const productService = {
  createProduct: (product: Product) => api.post<Product>('/products', product),
  getProductById: (id: number) => api.get<Product>(`/products/${id}`),
  getAllProducts: () => api.get<Product[]>('/products'),
  updateProduct: (id: number, product: Product) => api.put<Product>(`/products/${id}`, product),
  deleteProduct: (id: number) => api.delete(`/products/${id}`),
  updateProductQuantity: (id: number, change: number) => 
    api.put<Product>(`/products/${id}/quantity`, {}, { params: { change } }),
};

// Purchase Services
export const purchaseService = {
  createPurchase: (purchase: Purchase) => api.post<Purchase>('/purchases', purchase),
  getPurchaseById: (id: number) => api.get<Purchase>(`/purchases/${id}`),
  getAllPurchases: () => api.get<Purchase[]>('/purchases'),
  getPurchasesByUserId: (userId: number) => api.get<Purchase[]>(`/purchases/user/${userId}`),
  getPurchaseLogs: () => api.get<PurchaseLog[]>('/purchases/logs/all'),
  completePurchase: (id: number) => api.put<Purchase>(`/purchases/${id}/complete`),
};

// App Config Services
export const appConfigService = {
  getConfig: () => api.get<AppConfig>('/app-config'),
  updatePixImageUrl: (pixImageUrl: string) => api.put<AppConfig>('/app-config/pix-image-url', { pixImageUrl }),
  updateCompanyLogoUrl: (companyLogoUrl: string) => api.put<AppConfig>('/app-config/company-logo-url', { companyLogoUrl }),
  updatePixSettings: (pixKey: string, pixMerchantName: string, pixMerchantCity: string) =>
    api.put<AppConfig>('/app-config/pix-settings', { pixKey, pixMerchantName, pixMerchantCity }),
};

export const pixService = {
  generateDynamicQr: (data: PixQrRequest) => api.post<PixQrResponse>('/pix/generate', data),
};

export const adminAccessService = {
  authenticate: (password: string) => api.post<{ authorized: boolean }>('/admin-access/authenticate', { password }),
};

export default api;
