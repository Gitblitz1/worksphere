/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    swcMinify: true,
    webpack: (config, { isServer }) => {
        // Fix for node-fetch and encoding
        if (!isServer) {
            config.resolve.fallback = {
                ...config.resolve.fallback,
                "encoding": false,
                "undici": false,
                "fetch": false,
                "request": false,
                "http": false,
                "https": false,
                "stream": false,
                "url": false,
                "zlib": false,
                "util": false,
                "net": false,
                "tls": false,
                "fs": false,
                "path": false,
                "crypto": false,
                "os": false,
            };
        }
        return config;
    },
    transpilePackages: ['undici', 'node-fetch'],
    experimental: {
        esmExternals: 'loose'
    }
}

module.exports = nextConfig