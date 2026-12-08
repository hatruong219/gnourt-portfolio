import type { NextConfig } from "next";
import { build } from "velite";

const MUSIC_ORIGIN = "https://may-tram.tail6ac4bf.ts.net";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  async redirects() {
    return [
      { source: "/about", destination: "/", permanent: true },
      // /youtube: trình nghe nhạc cá nhân chạy trên Máy trạm (Tailscale Funnel), có mật khẩu
      { source: "/youtube", destination: `${MUSIC_ORIGIN}/`, permanent: false },
      { source: "/youtube/:path*", destination: `${MUSIC_ORIGIN}/:path*`, permanent: false },
    ];
  },
  webpack: (config) => {
    config.plugins.push(new VeliteWebpackPlugin());
    return config;
  },
};

class VeliteWebpackPlugin {
  static started = false;
  // biome-ignore lint/suspicious/noExplicitAny: webpack compiler type from velite plugin
  apply(compiler: any) {
    compiler.hooks.beforeCompile.tapPromise("VeliteWebpackPlugin", async () => {
      if (VeliteWebpackPlugin.started) return;
      VeliteWebpackPlugin.started = true;
      const dev = compiler.options.mode === "development";
      await build({ watch: dev, clean: !dev });
    });
  }
}

export default nextConfig;
