import type { MetadataRoute } from 'next'

import { BASE_PATH } from '@/lib/config'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Cashier Report',
    short_name: 'Cashier',
    description: 'End-of-Day Cash Report',
    start_url: `${BASE_PATH}/`,
    display: 'standalone',
    theme_color: '#2563eb',
    background_color: '#ffffff',
    icons: [
      { src: `${BASE_PATH}/favicon.ico`, sizes: '64x64 32x32 24x24 16x16', type: 'image/x-icon' },
      { src: `${BASE_PATH}/apple-icon.png`, sizes: '192x192', type: 'image/png' },
      { src: `${BASE_PATH}/icon.png`, sizes: '512x512', type: 'image/png' },
    ],
  }
}
