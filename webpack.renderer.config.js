// webpack.renderer.config.js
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
  resolve: {
    extensions: ['.js', '.jsx'],
  },
 
};