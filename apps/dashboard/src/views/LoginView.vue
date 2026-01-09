<template>
  <div class="page">
    <div class="card-wrap">
      <Card class="card">
        <template #title>
          <div class="title">
            <span class="brand">TurboVets</span>
            <span class="subtitle">Sign in to continue</span>
          </div>
        </template>

        <template #content>
          <form class="form" @submit.prevent="onSubmit">
            <div class="field">
              <label for="email" class="label">Email</label>
              <InputText
                id="email"
                v-model.trim="email"
                type="email"
                placeholder="Email"
                autocomplete="username"
                :disabled="auth.loading"
                class="w-full"
              />
            </div>

            <div class="field">
              <label for="password" class="label">Password</label>
              <Password
                id="password"
                v-model="password"
                :feedback="false"
                toggleMask
                fluid
                placeholder="Password"
                autocomplete="current-password"
                :disabled="auth.loading"
              />
            </div>

            <Message
              v-if="errorText"
              severity="error"
              :closable="false"
              class="mt-2"
            >
              {{ errorText }}
            </Message>

            <Button
              type="submit"
              label="Sign in"
              icon="pi pi-sign-in"
              class="w-full mt-3"
              :loading="auth.loading"
              :disabled="!canSubmit || auth.loading"
            />
          </form>
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

// PrimeVue components (ensure installed)
import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';
import Message from 'primevue/message';

const router = useRouter();
const auth = useAuthStore();

const email = ref('owner@demo.com');
const password = ref('Password123!');
const errorText = ref<string>('');

const canSubmit = computed(() => {
  return email.value.length > 3 && password.value.length > 3;
});

// Clear error when user edits fields
watch([email, password], () => {
  errorText.value = '';
});

async function onSubmit() {
  errorText.value = '';

  try {
    await auth.login(email.value, password.value);
    await router.replace('/tasks');
  } catch (e: any) {
    // Prefer store error if you set it there
    errorText.value =
      auth.error || e?.response?.data?.message || 'Login failed';
  }
}
</script>

<style scoped>
/* lightweight “polish” without Tailwind */
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--surface-ground);
  color: var(--text-color);
}

.card-wrap {
  width: 100%;
  max-width: 440px;
}

.card {
  background: var(--surface-card);
  color: var(--text-color);
}

.title {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.brand {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.subtitle {
  font-size: 13px;
  opacity: 0.75;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-size: 13px;
  font-weight: 600;
  opacity: 0.9;
}

.mono {
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono',
    'Courier New', monospace;
}
</style>
