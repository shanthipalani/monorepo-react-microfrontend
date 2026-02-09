const HtmlWebPackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');

const deps = require('./package.json').dependencies;

module.exports = {
    output: {
        publicPath: 'http://localhost:8083/',
    },

    resolve: {
        extensions: ['.tsx', '.ts', '.jsx', '.js', '.json'],
    },

    devServer: {
        port: 8083,
        historyApiFallback: true,
    },

    module: {
        rules: [
            {
                test: /\.m?js/,
                type: 'javascript/auto',
                resolve: {
                    fullySpecified: false,
                },
            },
            {
                test: /\.(ts|tsx|js|jsx)$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                },
            },
        ],
    },

    plugins: [
        new ModuleFederationPlugin({
            name: 'remoteContext',
            filename: 'remoteEntry.js',
            remotes: {},
            exposes: {
                './RemoteContextBus': './src/RemoteContextBus',
                './RemoteContextProvider': './src/RemoteContextProvider',
                './useRemoteContext': './src/useRemoteContext',
                './index': './src/index',
            },
            shared: {
                ...deps,
                react: {
                    singleton: true,
                    requiredVersion: deps.react,
                },
            },
        }),
        new HtmlWebPackPlugin({
            template: './public/index.html',
        }),
    ],
};
