import { defineStore } from 'pinia';
import { http } from '../app/api/http';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('accessToken') || '',
    email: '',
    loading: false,
    error: '',
  }),
  getters: {
    isAuthed: (s) => !!s.token,
  },
  actions: {
    async login(email: string, password: string) {
      this.loading = true;
      this.error = '';
      try {
        const res = await http.post('/auth/login', { email, password });
        this.token = res.data.accessToken;
        localStorage.setItem('accessToken', this.token);
        this.email = email;
      } catch (e: any) {
        this.error = e?.response?.data?.message ?? 'Login failed';
        throw e;
      } finally {
        this.loading = false;
      }
    },
    logout() {
      this.token = '';
      this.email = '';
      this.error = '';
      localStorage.removeItem('accessToken');
    },
  },
});
