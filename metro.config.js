/* eslint-env node */
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver || {};
config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules || {}),
  crypto: require.resolve("./shims/node-crypto"),
  "node:crypto": require.resolve("./shims/node-crypto"),
  fs: require.resolve("./shims/node-fs"),
  "node:fs": require.resolve("./shims/node-fs"),
  util: require.resolve("./shims/node-util"),
  "node:util": require.resolve("./shims/node-util"),
  stream: require.resolve("./shims/node-stream"),
  "node:stream": require.resolve("./shims/node-stream"),
  buffer: require.resolve("./shims/node-buffer"),
  "node:buffer": require.resolve("./shims/node-buffer"),
};

module.exports = withNativeWind(config, { input: "./global.css" });
