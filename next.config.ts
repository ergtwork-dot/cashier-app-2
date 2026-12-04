import type { NextConfig } from 'next'

// Production is a static export served from a GitHub Pages project subpath
// (https://ergtwork-dot.github.io/cashier-app-2/); dev stays at the root.
const isProd = process.env.NODE_ENV === 'production'
const basePath = isProd ? '/cashier-app-2' : ''

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
}

export default nextConfig
