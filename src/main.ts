import './assets/styles/main.css'
import 'vue-sonner/style.css'

import { createApp } from 'vue'
import { toast } from 'vue-sonner'
import { dialog, loadingBar } from '@/utils/feedback'
import { setupPinia } from './stores'
import { setupRouter } from './router'
import { setupPlugins } from './plugins'

import AppLoading from './components/AppLoading/index.vue'
import AppProvider from './components/AppProvider/index.vue'

async function bootstrap() {
  window.$message = toast
  window.$dialog = dialog
  window.$loadingBar = loadingBar
  const loadingApp = createApp(AppLoading)
  loadingApp.mount('#app-loading')
  const app = createApp(AppProvider)
  setupPinia(app)
  setupPlugins(app)
  await setupRouter(app)
  app.mount('#app')
  loadingApp.unmount()
}

bootstrap()
