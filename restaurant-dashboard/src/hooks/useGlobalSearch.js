import { useState, useEffect } from 'react';
import { menuApi } from '../api/menu';
import { ordersApi } from '../api/orders';
import { statsApi } from '../api/stats';

export const useGlobalSearch = (restaurantId, query) => {
  const [results, setResults] = useState({
    products: [],
    orders: [],
    clients: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.trim().length < 2 || !restaurantId) {
      setResults({ products: [], orders: [], clients: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [productsRes, ordersRes, clientsRes] = await Promise.all([
          menuApi.listProducts(restaurantId, { search: query }),
          ordersApi.list({ search: query }),
          statsApi.restaurantClients(restaurantId),
        ]);

        const products = (productsRes.data.products || [])
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 5);

        const orders = (ordersRes.data.items || []).slice(0, 5);

        const clients = (clientsRes.data.clients || [])
          .filter(
            (c) =>
              c.name?.toLowerCase().includes(query.toLowerCase()) ||
              c.email?.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, 5);

        setResults({ products, orders, clients });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, restaurantId]);

  return { results, loading };
};