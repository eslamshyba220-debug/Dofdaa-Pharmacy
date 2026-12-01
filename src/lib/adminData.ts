import { CustomerRecord, OrderReceipt, ProductReview } from '../types/pharmacy';
import { readCatalogFromSupabase } from './catalog';
import { requireSupabase } from './supabase';

const numberValue = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

function mapOrder(row: Record<string, unknown>): OrderReceipt {
  const createdAt = String(row.created_at || '');
  const createdDate = createdAt ? new Date(createdAt) : new Date(0);
  const items = Array.isArray(row.items)
    ? row.items.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        id: String(item.id || ''),
        name: String(item.name || ''),
        image: String(item.image || ''),
        quantity: numberValue(item.quantity),
        price: numberValue(item.price),
      }))
    : [];
  return {
    orderNumber: String(row.order_number || ''),
    date: createdAt ? createdDate.toLocaleDateString('en-CA') : '',
    time: createdAt ? createdDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '',
    createdAt,
    total: numberValue(row.total),
    subtotal: numberValue(row.subtotal),
    discount: numberValue(row.discount),
    deliveryFee: numberValue(row.delivery_fee),
    paymentMethod: row.payment_method === 'card' ? 'card' : 'cod',
    customerName: String(row.customer_name || ''),
    phone: String(row.phone || ''),
    address: String(row.address || ''),
    itemsCount: items.reduce((sum, item) => sum + item.quantity, 0),
    customerUserId: typeof row.customer_user_id === 'string' ? row.customer_user_id : undefined,
    status: row.status === 'confirmed' || row.status === 'out_for_delivery' || row.status === 'delivered' || row.status === 'cancelled'
      ? row.status
      : 'new',
    items,
  };
}

function mapCustomer(row: Record<string, unknown>): CustomerRecord {
  return {
    id: String(row.id || ''),
    authUserId: typeof row.auth_user_id === 'string' ? row.auth_user_id : null,
    name: String(row.full_name || ''),
    phone: typeof row.phone === 'string' ? row.phone : null,
    email: typeof row.email === 'string' ? row.email : null,
    address: String(row.address || ''),
    createdAt: String(row.created_at || ''),
  };
}

export async function readAdminDashboard() {
  const client = requireSupabase();
  const [catalog, ordersResult, customersResult, visitsResult] = await Promise.all([
    readCatalogFromSupabase(true),
    client.from('orders').select('*').order('created_at', { ascending: false }),
    client.from('customers').select('*').order('created_at', { ascending: false }),
    client.from('site_visits').select('visited_on'),
  ]);
  for (const result of [ordersResult, customersResult, visitsResult]) {
    if (result.error) throw result.error;
  }
  const orders = ((ordersResult.data || []) as Record<string, unknown>[]).map(mapOrder);
  const customers = ((customersResult.data || []) as Record<string, unknown>[]).map(mapCustomer);
  const visits = ((visitsResult.data || []) as { visited_on: string }[]).reduce<Record<string, number>>((totals, visit) => {
    totals[visit.visited_on] = (totals[visit.visited_on] || 0) + 1;
    return totals;
  }, {});
  return { ...catalog, orders, customers, visits };
}

export async function setOrderStatus(orderNumber: string, status: NonNullable<OrderReceipt['status']>) {
  const { error } = await requireSupabase()
    .from('orders')
    .update({ status })
    .eq('order_number', orderNumber);
  if (error) throw error;
}

export async function removeOrder(orderNumber: string) {
  const { error } = await requireSupabase().from('orders').delete().eq('order_number', orderNumber);
  if (error) throw error;
}

export async function setReviewStatus(id: string, status: ProductReview['status']) {
  const { error } = await requireSupabase().from('product_reviews').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function removeReview(id: string) {
  const { error } = await requireSupabase().from('product_reviews').delete().eq('id', id);
  if (error) throw error;
}

export async function readCustomerOrders(userId: string): Promise<OrderReceipt[]> {
  const { data, error } = await requireSupabase()
    .from('orders')
    .select('*')
    .eq('customer_user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data || []) as Record<string, unknown>[]).map(mapOrder);
}

export async function createOrder(receipt: OrderReceipt, userId?: string) {
  const { error } = await requireSupabase().from('orders').insert({
    order_number: receipt.orderNumber,
    customer_name: receipt.customerName,
    phone: receipt.phone || '',
    address: receipt.address,
    payment_method: receipt.paymentMethod,
    status: 'new',
    subtotal: receipt.subtotal ?? receipt.total,
    discount: receipt.discount ?? 0,
    delivery_fee: receipt.deliveryFee ?? 0,
    total: receipt.total,
    items: receipt.items || [],
    customer_user_id: userId || null,
  });
  if (error) throw error;
}
