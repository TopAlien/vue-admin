import { createApp } from 'vue'
import { createPinia } from 'pinia'
import directive from './directive'
import router from '@/router/index.js'
import 'virtual:uno.css'
import './styles/global.less'
import App from './app.vue'

import './bootstrap.js'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(directive)
app.use(router)
app.mount('#app')
