/** @type {import('next').NextConfig} */
const nextConfig = {
  // CRITICAL: Enables Next.js to output a minimal, production-ready
  // standalone folder, which is necessary for the Dockerfile's runner stage.
  output: 'standalone', 
  
  // Optional: Allows Next.js to fetch content from the external API (backend service)
  // if you are using relative URLs in your frontend.
  // This is often required in complex setups.
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://backend:8001',
  },
  
  // If you are using React's Strict Mode, you can disable it if it causes issues
  // reactStrictMode: false, 
};

module.exports = nextConfig;
