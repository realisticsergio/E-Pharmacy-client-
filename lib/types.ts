export interface Product {
  _id: string;
  name: string;
  photo: string;
  supplier: string;
  brand: string;
  stock: number;
  price: number;
  category: string;
  discount: number;
  rating?: number;
  description?: string;
}

export interface Pharmacy {
  _id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  rating?: number;
  status?: 'OPEN' | 'CLOSE';
}

export interface CustomerReview {
  _id: string;
  name: string;
  testimonial: string;
  photo?: string;
}

/** GET /promo-banners; the server's built-in defaults have no `_id`. */
export interface PromoBanner {
  _id: string;
  title: string;
  discount: string;
  buttonText: string;
  link: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

/** Public user fields: login/register return { name, email, phone },
 * GET /user/user-info returns only { name, email }. */
export interface AuthUser {
  name: string;
  email: string;
  phone?: string;
}

/** POST /user/login and POST /user/register */
export interface AuthResponse {
  token: string;
  user: AuthUser;
}
