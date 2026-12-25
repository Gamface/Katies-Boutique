// Product photos uploaded in /admin/products are served from Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained server bundle for the Docker image (see Dockerfile / DEPLOY.md).
  output: "standalone",
  // Room for one product photo (max 5 MB, see src/lib/product-photo.ts) plus the form fields.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      ...(supabaseUrl ? [new URL("/storage/v1/object/public/product-images/**", supabaseUrl)] : []),
    ],
  },
};

export default nextConfig;
