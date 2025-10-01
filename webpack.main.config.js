// webpack.main.config.js

module.exports = {
  /**
   * This is the main entry point for your application's main process.
   */
  entry: './src/main.js',

  /**
   * Tell Webpack how to handle different file types.
   * This is your original rule for processing JavaScript files.
   */
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: { presets: ['@babel/preset-env'] },
        },
      },
    ],
  },

  /**
   * THE FIX for the "fetch is not a function" error.
   * This tells Webpack to not bundle 'node-fetch' and to use the
   * version from node_modules at runtime.
   */
  externals: {
    'node-fetch': 'commonjs node-fetch',
  },

  /**
   * Configure how modules are resolved.
   * We are not including the 'alias' line that caused previous errors.
   */
  resolve: {
    extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
  },
};