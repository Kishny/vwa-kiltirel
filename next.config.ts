import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  compress: true,

  images: {
    formats: ["image/avif", "image/webp"],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Bannières des signatures e-mail.
        //
        // Elles restent publiquement accessibles : le relais d'images de
        // Gmail doit pouvoir les charger, et il ne lit ni robots.txt ni
        // cet en-tête. L'en-tête ne parle qu'aux moteurs de recherche, à
        // qui l'on demande de ne pas les indexer — une bannière de
        // signature n'a pas à remonter dans Google Images.
        //
        // Le cache est long parce que ces fichiers ne changent pas : à
        // chaque ouverture d'un message, Gmail rappelle l'URL.
        source: "/signatures/:path*",
        headers: [
          ...securityHeaders,
          { key: "X-Robots-Tag", value: "noindex, noimageindex" },
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
