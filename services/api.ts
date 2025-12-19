import { Product, User, Order, CreateOrderRequest, SupportTicket, AuthResponse, UserRole } from '../types';
import { MOCK_PRODUCTS, API_DELAY } from '../constants';
import { CONFIG } from '../config';

// --- LOCAL DATABASE ENGINE (Backup Mode) ---
const DB_KEYS = {
  PRODUCTS: 'innovi_db_products',
  ORDERS: 'innovi_db_orders',
  USERS: 'innovi_db_users',
  TICKETS: 'innovi_db_tickets'
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to read table (Backup)
const dbRead = (key: string): any[] => {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
};

// Helper to write table (Backup)
const dbWrite = (key: string, data: any[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};


// --- REAL API CLIENT (Connected to JSON Server) ---
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    try {
      const storage = localStorage.getItem('innovi-auth');
      if (storage) {
        const { state } = JSON.parse(storage);
        if (state?.user?.token) headers['Authorization'] = `Bearer ${state.user.token}`;
      }
    } catch (e) { console.error(e); }
    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    try {
      const response = await fetch(url, {
        ...options,
        headers: { ...this.getHeaders(), ...options.headers },
      });
      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }
      if (response.status === 204) return {} as T;
      return response.json();
    } catch (error) {
      console.error("Connection Failed. Make sure json-server is running: npx json-server --watch db.json --port 8000");
      throw error;
    }
  }

  // --- AUTH ---
  // JSON Server does not handle authentication. We bypass network calls here
  // so you can log in nicely while testing products/orders with the DB file.
  async login(email: string, password: string): Promise<User> {
    await sleep(500);
    // Return a mock user so the app works
    if (email.includes('admin')) {
      return { id: 'admin-1', name: 'Admin User', email, role: UserRole.ADMIN, token: 'mock-jwt-admin' };
    }
    return { id: 'user-1', name: 'Innovi Customer', email, role: UserRole.CUSTOMER, token: 'mock-jwt-user' };
  }

  async register(name: string, email: string, password: string): Promise<User> {
    await sleep(500);
    const newUser = {
      id: `${Date.now()}`, // Simple unique ID
      name,
      email,
      phone: "", // Default empty
      address: "", // Default empty
      gender: "Unspecified",
      age: 0
    };

    if (!CONFIG.USE_MOCK_API) {
      try {
        await this.request('/customers', {
          method: 'POST',
          body: JSON.stringify(newUser)
        });
      } catch (e) {
        console.error("Failed to save user to DB", e);
      }
    }

    return { id: newUser.id, name, email, role: UserRole.CUSTOMER, token: 'mock-jwt-new' };
  }

  // --- PRODUCTS ---
  async getProducts(query: string = ''): Promise<Product[]> {
    if (CONFIG.USE_MOCK_API) {
      await sleep(API_DELAY);
      return dbRead(DB_KEYS.PRODUCTS).length ? dbRead(DB_KEYS.PRODUCTS) : MOCK_PRODUCTS;
    }
    // Connects to db.json via json-server
    return this.request<Product[]>(`/products${query}`);
  }

  async getProductById(id: string): Promise<Product | undefined> {
    if (CONFIG.USE_MOCK_API) {
      await sleep(API_DELAY);
      const products = dbRead(DB_KEYS.PRODUCTS).length ? dbRead(DB_KEYS.PRODUCTS) : MOCK_PRODUCTS;
      return products.find((p: Product) => p.id === id);
    }
    return this.request<Product>(`/products/${id}`);
  }

  // --- ORDERS ---
  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    if (CONFIG.USE_MOCK_API) {
      // ... (Existing LocalStorage Logic omitted for brevity) ...
      await sleep(API_DELAY);
      return {} as Order; // Stub
    }

    // Prepare data for JSON Server
    // Since json-server is "dumb" (doesn't have backend logic), we must 
    // construct the full Order object here before saving it.

    // 1. Fetch current product details to ensure we save full item data (name, image)
    //    because the UI needs this to display the order history later.
    const allProducts = await this.getProducts();

    const fullItems = orderData.items.map(item => {
      const product = allProducts.find(p => p.id === item.productId);
      if (!product) throw new Error("Product not found");
      return {
        ...product,
        quantity: item.quantity,
        selectedSize: item.size
      };
    });

    const payload = {
      userId: 'user-1', // Mock ID since auth is mocked
      items: fullItems,
      total: orderData.total,
      address: orderData.address,
      paymentMethod: orderData.paymentMethod,
      status: 'Processing',
      date: new Date().toISOString(),
      trackingNumber: `DHL-${Math.floor(Math.random() * 99999999)}`
    };

    // Save to db.json
    return this.request<Order>('/orders', {
      method: 'POST', body: JSON.stringify(payload),
    });
  }

  async getOrders(): Promise<Order[]> {
    if (CONFIG.USE_MOCK_API) {
      await sleep(API_DELAY);
      return dbRead(DB_KEYS.ORDERS);
    }
    // Read from db.json
    return this.request<Order[]>('/orders');
  }

  // --- SUPPORT ---
  async submitSupportTicket(ticket: { subject: string, message: string }): Promise<SupportTicket> {
    const payload = {
      ...ticket,
      id: `TKT-${Date.now()}`,
      userId: 'user-1',
      status: 'Open',
      date: new Date().toISOString()
    };

    if (CONFIG.USE_MOCK_API) {
      // LocalStorage logic
      return payload as SupportTicket;
    }

    // Save to db.json
    return this.request<SupportTicket>('/support', {
      method: 'POST', body: JSON.stringify(payload),
    });
  }
}

export const ApiService = new ApiClient(CONFIG.API_BASE_URL);