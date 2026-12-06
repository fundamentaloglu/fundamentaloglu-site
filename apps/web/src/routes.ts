import { type RouteConfig, index, route } from '@react-router/dev/routes';
export default [
 index('routes/home.tsx'),
 route('en','routes/home.tsx',{id:'home-en'}),
 route(':lang?/shop','routes/shop.tsx'),
 route(':lang?/product/:handle','routes/product.tsx'),
 route(':lang?/cart','routes/cart.tsx'),
 route(':lang?/checkout/:result','routes/checkout-result.tsx'),
 route(':lang?/:section','routes/information.tsx'),
 route('sitemap.xml','routes/sitemap.xml.ts'),
 route('robots.txt','routes/robots.txt.ts'),
 route('api/health','routes/api.health.ts'),
 route('api/*','routes/api.$.ts'),
] satisfies RouteConfig;
