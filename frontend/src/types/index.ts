export interface User {
  id?: number;
  name: string;
  phone: string;
  isNatyAppMember: boolean;
  isActive?: boolean;
}

export interface Product {
  id?: number;
  name: string;
  description: string;
  imageUrl?: string;
  price: number;
  quantity: number;
}

export interface AppConfig {
  pixImageUrl?: string;
  companyLogoUrl?: string;
  pixKey?: string;
  pixMerchantName?: string;
  pixMerchantCity?: string;
}

export interface PixQrRequest {
  amount: number;
  description?: string;
  txid?: string;
}

export interface PixQrResponse {
  payload: string;
  qrCodeBase64: string;
  amount: string;
  txid: string;
}

export interface Purchase {
  id?: number;
  userId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
  paymentMethod: 'PIX' | 'OUTROS';
  completed: boolean;
  createdAt?: number;
}

export interface PurchaseLog {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
  paymentMethod: 'PIX' | 'OUTROS';
  createdAt: number;
}
