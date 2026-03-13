import path from 'node:path'

import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import AutoImport from 'unplugin-auto-import/vite'
import { TDesignResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { ConfigEnv, loadEnv, UserConfig } from 'vite'
import { viteMockServe } from 'vite-plugin-mock'
import svgLoader from 'vite-svg-loader'

const CWD = process.cwd()
// https://vitejs.dev/config/
export default ({ mode }: ConfigEnv): UserConfig => {
  const { VITE_BASE_URL, VITE_API_URL_PREFIX } = loadEnv(mode, CWD)
  return {
    base: VITE_BASE_URL,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    optimizeDeps: { force: true },
    css: {
      preprocessorOptions: {
        less: {
          modifyVars: {
            hack: `true; @import (reference) "${path.resolve('src/style/variables.less')}";`,
          },
          math: 'strict',
          javascriptEnabled: true,
        },
      },
    },

    plugins: [
      vue(),
      vueJsx(),
      viteMockServe({
        mockPath: 'mock',
        enable: true,
      }),
      AutoImport({
        imports: ['vue', 'vue-router', 'pinia'],
        resolvers: [
          TDesignResolver({
            library: 'vue-next',
          }),
        ],
        dts: 'src/auto-import.d.ts',
      }),
      Components({
        deep: true, // 搜索子目录
        dirs: ['src/components'], // 按需加载的文件夹
        resolvers: [
          TDesignResolver({
            library: 'vue-next',
          }),
        ], // ElementPlus按需加载
        dts: 'src/components.d.ts',
      }),
      svgLoader(),
      // visualizer({
      //   open: false,
      //   filename: 'stats.html',
      //   gzipSize: true,
      //   brotliSize: true,
      // }),
    ],

    server: {
      // host: '127.0.0.1', // 指定服务器主机名
      port: 5177, // 指定服务器端口
      // open: true, // 自动在浏览器中打开
      proxy: {
        // 代理taghub接口，解决CORS问题
        '/taghub': {
          target: 'https://taghub.cdollar.cn',
          changeOrigin: true, // 是否改变源地址
          secure: true, // 如果是https接口，需要配置这个参数
          rewrite: (path) => {
            // 将 /taghub/query-service/xxx 转换为 //taghub/query-service/xxx（保持双斜杠）
            return path.replace(/^\/taghub/, '//taghub')
          },
        },
        // '/leshu_dev/dollar-test-dashboard': {
        //   target: 'http://192.168.0.65:7788', // 代理的目标地址
        //   changeOrigin: true, // 是否改变源地址
        //   rewrite: (path) => path.replace(/^\/leshu_dev\/dollar-test-dashboard/, '/dollar-test-dashboard'), // 路径重写
        // },
        // '/leshu_dev': {
        //   target: 'http://192.168.0.65:7788', // 代理的目标地址
        //   changeOrigin: true, // 是否改变源地址
        //   rewrite: (path) => path.replace(/^\/leshu_dev/, '/dollar-test-dashboard'), // 路径重写
        // },
      },
    },
  }
}
