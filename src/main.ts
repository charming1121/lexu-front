/* eslint-disable simple-import-sort/imports */
import TDesign from 'tdesign-vue-next'
import { createApp } from 'vue'
import App from './App.vue'
// import router from './router'
// import { store } from './store'
import i18n from './locales'
// import registerDirectives from './directives'
import 'tdesign-vue-next/es/style/index.css'
import '@/style/reset-theme.css'
import '@/style/index.less'

const app = createApp(App)
// registerDirectives(app)
app.use(TDesign)
// app.use(store)
// app.use(router)
app.use(i18n)
// app.use(VueGtag, {
//   isEnabled: import.meta.env.MODE !== 'development',
//   property: {
//     id: 'G-03961N8QNK',
//     params: {
//       user_id: getCookie('username'),
//       send_page_view: false,
//       time: new Date(),
//     },
//   },
//   //   useDebugger: true,
// })

app.mount('#app')
