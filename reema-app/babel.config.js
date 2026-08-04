module.exports = function (api) {
  api.cache(true);

  return {
    presets: [
      [
        'babel-preset-expo',
        {
          jsxImportSource: 'nativewind',
          // Handles import.meta.url → require.resolve on web (official Expo solution)
          unstable_transformImportMeta: true,
          // Ensures web bundles are properly scoped
          web: {
            disableImportExportTransform: false,
          },
        },
      ],
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@':            './',
            '@/components': './components',
            '@/hooks':      './hooks',
            '@/services':   './services',
            '@/store':      './store',
            '@/constants':  './constants',
            '@/theme':      './theme',
            '@/types':      './types',
            '@/utils':      './utils',
            '@/assets':     './assets',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
