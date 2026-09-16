/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Emits .next/standalone for container hosting; harmless for `next start`.
  output: "standalone",
  experimental: {
    serverComponentsExternalPackages: ["@anthropic-ai/sdk"],
    serverActions: {
      // Server actions are CSRF-checked against the Origin header. Allow the
      // forwarding proxies used by GitHub Codespaces / github.dev so the app
      // works when the browser origin differs from the local host.
      allowedOrigins: ["localhost:3200", "127.0.0.1:3200", "*.app.github.dev", "*.githubpreview.dev", "*.github.dev"],
    },
  },
};

export default nextConfig;
