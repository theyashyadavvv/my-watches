import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if Supabase is configured
const isSupabaseConfigured = supabaseUrl && supabaseAnonKey &&
  !supabaseUrl.includes('YOUR_') && !supabaseAnonKey.includes('YOUR_');

// Create client (may be non-functional if not configured)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Helper to safely handle Supabase calls
const safeQuery = async (queryFn, defaultValue = []) => {
  if (!isSupabaseConfigured || !supabase) {
    console.warn('Supabase not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env');
    return defaultValue;
  }
  try {
    return await queryFn();
  } catch (error) {
    console.error('Supabase query error:', error);
    return defaultValue;
  }
};

// Products API
export const productsApi = {
  async getAll() {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }, []);
  },

  async getById(id) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    }, null);
  },

  async create(product) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();
      if (error) throw error;
      return data;
    }, null);
  },

  async update(id, updates) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('products')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }, null);
  },

  async delete(id) {
    return safeQuery(async () => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      if (error) throw error;
    }, null);
  },

  async getLowStock(threshold = 5) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .lte('stock', threshold)
        .order('stock', { ascending: true });
      if (error) throw error;
      return data || [];
    }, []);
  },

  async updateStock(id, newStock) {
    return this.update(id, { stock: newStock });
  }
};

// Orders API
export const ordersApi = {
  async getAll() {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (
            id,
            brand,
            model_name,
            copy_type,
            price,
            images
          )
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }, []);
  },

  async getById(id) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (*)
        `)
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    }, null);
  },

  async create(order) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .insert([order])
        .select()
        .single();
      if (error) throw error;
      return data;
    }, null);
  },

  async updateStatus(id, status) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .update({ order_status: status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }, null);
  },

  async cancel(id) {
    return this.updateStatus(id, 'Cancelled');
  },

  async getByStatus(status) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (
            id,
            brand,
            model_name,
            images
          )
        `)
        .eq('order_status', status)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }, []);
  },

  async getRecent(limit = 10) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (
            brand,
            model_name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data || [];
    }, []);
  }
};

// Customers API (extracted from orders)
export const customersApi = {
  async getAll() {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('customer_name, phone_number, delivery_city')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Remove duplicates based on phone number
      const uniqueCustomers = (data || []).reduce((acc, curr) => {
        if (!acc.find(c => c.phone_number === curr.phone_number)) {
          acc.push(curr);
        }
        return acc;
      }, []);

      return uniqueCustomers;
    }, []);
  },

  async getOrdersByPhone(phoneNumber) {
    return safeQuery(async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (
            brand,
            model_name,
            images
          )
        `)
        .eq('phone_number', phoneNumber)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }, []);
  }
};

// Image upload helper
export const uploadImage = async (file, bucket = 'product-images') => {
  if (!isSupabaseConfigured || !supabase) {
    console.warn('Supabase not configured. Cannot upload images.');
    return null;
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file);

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return publicUrl;
};

export const deleteImage = async (url, bucket = 'product-images') => {
  if (!isSupabaseConfigured || !supabase) {
    console.warn('Supabase not configured. Cannot delete images.');
    return;
  }

  const fileName = url.split('/').pop();
  const { error } = await supabase.storage
    .from(bucket)
    .remove([fileName]);
  if (error) throw error;
};
