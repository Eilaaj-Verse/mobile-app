import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeRequest } from '@/utils/axios';

const withAuth = async <T>(config: any): Promise<T> => {
  const token = await AsyncStorage.getItem('medi-app-token');
  if (!token) throw new Error('You need to be logged in to continue');
  return makeRequest<T>({ ...config, token });
};

export const commerceApi = {
  listProducts: () => makeRequest<{ data: any[] }>({ url: 'products', method: 'GET' }),
  listCategories: () => makeRequest<{ data: any[] }>({ url: 'categories', method: 'GET' }),
  productDetail: (id: string) => makeRequest<{ data: any }>({ url: `products/${id}`, method: 'GET' }),
  getCart: () => withAuth<{ data: any }>({ url: 'cart', method: 'GET' }),
  addToCart: (productId: string, quantity: number) =>
    withAuth({ url: 'cart/items', method: 'POST', body: { productId, quantity } }),
  updateCartItem: (productId: string, quantity: number) =>
    withAuth({ url: `cart/items/${productId}`, method: 'PATCH', body: { quantity } }),
  removeCartItem: (productId: string) =>
    withAuth({ url: `cart/items/${productId}`, method: 'DELETE' }),
  clearCart: () => withAuth({ url: 'cart/clear', method: 'POST' }),
  applyPromo: (code: string) => withAuth({ url: 'cart/apply-promo', method: 'POST', body: { code } }),
  removePromo: () => withAuth({ url: 'cart/remove-promo', method: 'POST' }),
  checkout: () => withAuth({ url: 'cart/checkout', method: 'POST' }),
  getWishlist: () => withAuth<{ data: any[] }>({ url: 'wishlist', method: 'GET' }),
  addToWishlist: (productId: string) => withAuth({ url: `wishlist/${productId}`, method: 'POST' }),
  removeFromWishlist: (productId: string) => withAuth({ url: `wishlist/${productId}`, method: 'DELETE' }),
  moveToCart: (productId: string, quantity: number) =>
    withAuth({ url: `wishlist/${productId}/move-to-cart`, method: 'POST', body: { quantity } }),
};
