import { createApp } from 'vue';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';

import Aura from '@primevue/themes/aura';
import 'primeicons/primeicons.css';

import App from './app/App.vue';
import router from './router';
import ToastService from 'primevue/toastservice';
import ConfirmationService from 'primevue/confirmationservice';
import Tooltip from 'primevue/tooltip';
import { initTheme } from './app/theme';

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: '.my-app-dark',
    },
  },
});

app.use(ToastService);
app.use(ConfirmationService);

app.directive('tooltip', Tooltip);

initTheme();

app.mount('#app');
