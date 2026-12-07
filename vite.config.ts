import childProcess from 'node:child_process';
import fs from 'node:fs';
import { defineConfig } from 'vite';
import { createHtmlPlugin } from 'vite-plugin-html';
import { visualizer } from 'rollup-plugin-visualizer';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import autoImport from 'unplugin-auto-import/vite';
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers';
import components from 'unplugin-vue-components/vite';

const __IS_PROD__ = process.env.NODE_ENV === 'production';

// https://vitejs.dev/config/
export default defineConfig({
    base: '',
    plugins: [
        vue(),
        vueJsx(),
        autoImport({
            imports: [
                'vue',
            ],
        }),
        components({
            resolvers: [NaiveUiResolver()],
        }),
        createHtmlPlugin({
            minify: {
                collapseWhitespace: true,
                collapseBooleanAttributes: true,
                decodeEntities: true,
                removeComments: true,
                removeAttributeQuotes: false,
                removeRedundantAttributes: true,
                removeScriptTypeAttributes: true,
                removeStyleLinkTypeAttributes: true,
                removeEmptyAttributes: true,
                useShortDoctype: true,
                processConditionalComments: true,
                sortAttributes: true,
                sortClassName: true,
                minifyCSS: true,
                minifyJS: true,
                minifyURLs: false,
            },
        }),
    ],
    build: {
        chunkSizeWarningLimit: Infinity,
        minify: 'oxc',
        cssMinify: 'lightningcss',
        target: 'esnext',
        rolldownOptions: {
            plugins: [
                visualizer({
                    gzipSize: true,
                    brotliSize: true,
                }),
            ],
            output: {
                entryFileNames: 'assets/[name].[hash:6].js',
                chunkFileNames: 'assets/[name].[hash:6].js',
                assetFileNames: 'assets/[name].[hash:6].[ext]',
            },
        },
    },
    define: {
        __IS_PROD__,
        // __COMMIT_HASH__: `"${childProcess.execSync('git rev-parse HEAD').toString().trim()}"`,
        // __COMMIT_TIME__: `"${(new Date(parseInt(childProcess.execSync('git log -1 --format="%at"').toString().trim(), 10) * 1000)).toISOString()}"`,
        __COMMIT_HASH__: `"__COMMIT_HASH__"`,
        __COMMIT_TIME__: `"__COMMIT_TIME__"`,
        __VUE_VERSION__: `"Vue ${JSON.parse(fs.readFileSync('./node_modules/vue/package.json', { encoding: 'utf-8' })).version}"`,
        __VITE_VERSION__: `"Vite ${JSON.parse(fs.readFileSync('./node_modules/vite/package.json', { encoding: 'utf-8' })).version}"`,
    },
});