import type { NextConfig } from 'next';

/**
 * En-têtes de sécurité envoyés avec chaque page.
 * - Le site ne peut pas être affiché dans un cadre d'un autre site (contre les faux boutons superposés)
 * - Le navigateur ne « devine » pas le type d'un fichier (une image reste une image)
 * - La caméra reste permise pour le scanner du jour J ; micro et position sont coupés
 */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=()' },
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
