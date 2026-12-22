const foto = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }];
export default {
  devIndicators: false,
  headers: async () => ['/fotos/:f*', '/pdf/:f*', '/web/:f*'].map(source => ({ source, headers: foto })),
  // direcciones del panel antes de que existiera la tienda
  redirects: async () => ['/catalogo', '/margenes', '/compras', '/compras/nueva', '/catalogo.json'].map(s => ({ source: s, destination: '/admin' + s, permanent: false })),
};
