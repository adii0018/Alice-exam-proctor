/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    if (process.env.NODE_ENV === 'production') {
      return []
    }
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*',
      },
    ]
  },
  webpack: (config, { webpack }) => {
    const apiUrl = process.env.VITE_API_URL || 'http://localhost:8000/api'
    const wsUrl = process.env.VITE_WS_URL || 'ws://localhost:8000/ws'
    const googleClientId = process.env.VITE_GOOGLE_CLIENT_ID || ''

    config.plugins.push(
      new webpack.DefinePlugin({
        'import.meta.env.VITE_API_URL': JSON.stringify(apiUrl),
        'import.meta.env.VITE_WS_URL': JSON.stringify(wsUrl),
        'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(googleClientId),
        'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV || 'development'),
        'import.meta.env.DEV': JSON.stringify(process.env.NODE_ENV !== 'production'),
        'import.meta.env.PROD': JSON.stringify(process.env.NODE_ENV === 'production'),
      })
    )

    return config
  },
}

export default nextConfig
