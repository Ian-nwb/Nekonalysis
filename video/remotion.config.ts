import path from 'node:path';
import { Config } from '@remotion/cli/config';

// The trailer draws the cats, rooms and places with the app's own code (../src/art), so they always match the app.
const here = (p: string) => path.join(process.cwd(), p);
Config.overrideWebpackConfig((c) => ({
  ...c,
  resolve: {
    ...c.resolve,
    alias: {
      ...(c.resolve?.alias ?? {}),
      'react-native-svg$': here('src/svg.tsx'),
      'react-native$': here('src/native.tsx'),
      react$: here('node_modules/react'),
      'react/jsx-runtime$': here('node_modules/react/jsx-runtime.js'),
    },
  },
}));
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
