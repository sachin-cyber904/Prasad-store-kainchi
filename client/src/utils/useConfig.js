import { useEffect, useState } from 'react';
import { api } from './api.js';

let cache;

// Shipping rules come from the server so client and server never disagree
export function useConfig() {
  const [cfg, setCfg] = useState(cache || { shippingFlat: 80, freeShippingAbove: 999 });
  useEffect(() => {
    if (cache) return;
    api('/config').then((c) => { cache = c; setCfg(c); }).catch(() => {});
  }, []);
  return cfg;
}
