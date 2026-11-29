import { createApp } from 'vue'
import { createHead } from '@unhead/vue/client'
import App from './App.vue'
import router from './router'
import store from './store'

import './registerServiceWorker'

createApp(App).use(createHead()).use(router).use(store).mount('#app')
