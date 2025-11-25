import { xanoRequest } from './xanoClient';
import { tryRequest, tryRequestWithId } from './apiUtils';

const ORDERS_PATH = import.meta?.env?.VITE_XANO_ORDERS_PATH || '/orders';
const ORDERS_ALT_PATHS = ['/order', '/pedidos', '/pedido', '/compra', '/compras'];

export async function listOrders(params = {}) {
  return tryRequest(ORDERS_PATH, ORDERS_ALT_PATHS, 'GET', undefined, params);
}

export async function createOrder(payload) {
  return tryRequest(ORDERS_PATH, ORDERS_ALT_PATHS, 'POST', payload);
}

export async function updateOrder(id, body) {
  const basePaths = [ORDERS_PATH, ...ORDERS_ALT_PATHS, '/orders', '/order', '/pedido', '/pedidos'];
  return tryRequestWithId(ORDERS_PATH, basePaths, id, 'PATCH', body);
}

export async function createOrderItem(payload) {
  const paths = ['/order_item', '/order_items', '/item_pedido'];
  return tryRequest(paths[0], paths.slice(1), 'POST', payload);
}

export async function getOrderItems(orderId) {
  const paths = ['/order_item', '/order_items'];
  // Custom logic for filtering, so we might keep a simplified version or use tryRequest and then filter
  // Let's use tryRequest to get the list first
  const data = await tryRequest(paths[0], paths.slice(1), 'GET');
  const list = Array.isArray(data) ? data : (data?.items || []);
  return list.filter(item => item.order_id === orderId);
}

export async function deleteOrder(id) {
  const basePaths = [ORDERS_PATH, ...ORDERS_ALT_PATHS, '/orders', '/order', '/pedido', '/pedidos'];
  return tryRequestWithId(ORDERS_PATH, basePaths, id, 'DELETE');
}