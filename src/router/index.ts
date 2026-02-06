import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

import type { RouteMeta } from '@/types/interface'

const routes: Array<RouteRecordRaw & { meta?: RouteMeta }> = [
  {
    path: '/',
    component: () => import('@/layouts/index.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/pages/home/index.vue'),
        meta: {
          title: '首页',
          icon: 'home',
        },
      },
      {
        path: 'lexu',
        name: 'Lexu',
        component: () => import('@/pages/lexu/index.vue'),
        meta: {
          title: '乐素',
          icon: 'app',
        },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
