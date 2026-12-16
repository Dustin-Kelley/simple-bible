const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

const yvReaderToolbarPatch = path.resolve(
  __dirname,
  'src/patches/yv-bible-reader-toolbar.js',
);
const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === './bible-reader-toolbar' &&
    context.originModulePath.includes(
      `${path.sep}@youversion${path.sep}platform-react-native-expo-ui${path.sep}build${path.sep}native${path.sep}bible-reader.js`,
    )
  ) {
    return { type: 'sourceFile', filePath: yvReaderToolbarPatch };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './src/global.css', inlineRem: 16 });
