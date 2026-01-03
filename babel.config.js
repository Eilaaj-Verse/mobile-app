module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      // Keep this last per reanimated docs.
      "react-native-reanimated/plugin",
    ],
  };
};
