// webpack.renderer.config.js
const path = require('path');
module.exports = {
  // ... other properties like 'resolve' might be here ...
  module: {
    rules: [
      // This is your EXISTING rule for JavaScript/React files. Leave it here.
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react'],
          },
        },
      },
      // --- ADD OUR NEW CSS RULE HERE ---
      {
        test: /\.css$/,
        use: [
          { loader: 'style-loader' },
          { loader: 'css-loader' },
          { loader: 'postcss-loader' }
        ],
      },
      // You might have other rules for images, etc. here.
    ],
    
  },
  // webpack.renderer.config.js (or the merge section in electron-react-boilerplate)
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@core': path.resolve(__dirname, 'src/core'),
      '@features': path.resolve(__dirname, 'src/features'),
      '@shared': path.resolve(__dirname, 'src/shared'),
     
    },
    extensions: ['.js', '.jsx', '.json'],
  },
};
