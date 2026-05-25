// src/hooks/useProducts.js
import { useState, useEffect, useCallback } from 'react';
import { productAPI } from '../api/services';

export function useProducts(params = {}) {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [meta,     setMeta]     = useState({ total:0, pages:1, page:1 });

  const key = JSON.stringify(params);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await productAPI.getAll(params);
      setProducts(r.data.products);
      setMeta({ total: r.data.total, pages: r.data.pages, page: r.data.page });
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [key]); // eslint-disable-line

  useEffect(() => { fetch(); }, [fetch]);
  return { products, loading, error, meta, refetch: fetch };
}

export function useProduct(id) {
  const [product,  setProduct]  = useState(null);
  const [reviews,  setReviews]  = useState([]);
  const [similar,  setSimilar]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productAPI.getById(id)
      .then(r => {
        setProduct(r.data.product);
        setReviews(r.data.reviews || []);
        setSimilar(r.data.similar || []);
      })
      .catch(e => setError(e.response?.data?.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  return { product, reviews, similar, loading, error };
}

// src/hooks/useOrders.js
import { useState, useEffect } from 'react';
import { orderAPI } from '../api/services';

export function useOrders(params = {}) {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta,    setMeta]    = useState({ total:0, pages:1 });

  useEffect(() => {
    orderAPI.getMyOrders(params)
      .then(r => {
        setOrders(r.data.orders);
        setMeta({ total: r.data.total, pages: r.data.pages });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [JSON.stringify(params)]); // eslint-disable-line

  return { orders, loading, meta };
}

export function useOrder(id) {
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    orderAPI.getById(id)
      .then(r => setOrder(r.data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const cancel = async reason => {
    const r = await orderAPI.cancel(id, reason);
    setOrder(r.data.order);
  };

  return { order, loading, cancel };
}

// src/hooks/useAddresses.js
import { useState, useEffect } from 'react';
import { addressAPI } from '../api/services';

export function useAddresses() {
  const [addresses, setAddresses] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    addressAPI.getAll()
      .then(r => setAddresses(r.data.addresses))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const add = async data => {
    const r = await addressAPI.add(data);
    setAddresses(r.data.addresses);
    return r.data.addresses;
  };

  const update = async (id, data) => {
    const r = await addressAPI.update(id, data);
    setAddresses(r.data.addresses);
  };

  const remove = async id => {
    const r = await addressAPI.delete(id);
    setAddresses(r.data.addresses);
  };

  return { addresses, loading, add, update, remove };
}
