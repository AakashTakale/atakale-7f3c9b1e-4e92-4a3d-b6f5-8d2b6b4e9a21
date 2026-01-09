<template>
  <div class="page">
    <Toast />
    <ConfirmDialog />

    <div class="shell">
      <div class="topbar">
        <div class="left">
          <h1 class="h1">Tasks</h1>
          <span class="subtle">RBAC + org-scoped tasks</span>
        </div>

        <div class="right">
          <Button
            :icon="dark ? 'pi pi-sun' : 'pi pi-moon'"
            severity="secondary"
            text
            rounded
            @click="onToggleTheme"
          />

          <Button
            label="New Task"
            icon="pi pi-plus"
            @click="openCreate"
            :disabled="isBusy"
          />
          <Button
            label="Logout"
            icon="pi pi-sign-out"
            severity="secondary"
            @click="logout"
            :disabled="isBusy"
          />
        </div>
      </div>

      <Card class="card">
        <template #content>
          <div class="controls-wrap">
            <div class="controls">
              <IconField iconPosition="left" class="search">
                <InputIcon class="pi pi-search" />
                <InputText
                  v-model.trim="t.query.value"
                  placeholder="Search title…"
                  class="w-full"
                  :disabled="isBusy"
                />
              </IconField>

              <Dropdown
                v-model="t.statusFilter.value"
                :options="statusOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Status"
                class="status"
                showClear
                :disabled="isBusy"
              />

              <Button
                label="Refresh"
                icon="pi pi-refresh"
                severity="secondary"
                @click="t.load"
                :loading="isBusy"
                :disabled="t.orgBootstrapping.value"
              />
            </div>

            <div v-if="t.orgBootstrapping.value" class="mt">
              <Message severity="info" :closable="false">
                Bootstrapping your org context…
              </Message>
            </div>

            <div v-if="t.errorText.value" class="mt">
              <Message severity="error" :closable="false">
                {{ t.errorText.value }}
              </Message>
            </div>

            <div class="mt">
              <TaskTable
                :tasks="t.filteredTasks.value"
                :loading="isBusy"
                :canCreate="canCreate"
                @create="openCreate"
                @edit="openEdit"
                @delete="confirmDelete"
              />
            </div>
          </div>
        </template>
      </Card>
    </div>

    <TaskDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :task="selectedTask"
      :orgId="t.activeOrgId.value"
      :loading="t.saving.value"
      :error="dialogError"
      @submit="onSubmitDialog"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';

import { useAuthStore } from '../stores/auth';
import { useTasks } from '../composables/useTasks';
import type { Task, TaskStatus } from '../app/api/tasks.api';

import TaskDialog from '../components/tasks/TaskDialog.vue';
import TaskTable from '../components/tasks/TaskTable.vue';

import { isDarkMode, toggleTheme } from '../app/theme';

// PrimeVue components used in this view
import Card from 'primevue/card';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Dropdown from 'primevue/dropdown';
import Message from 'primevue/message';
import Toast from 'primevue/toast';
import ConfirmDialog from 'primevue/confirmdialog';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';

const router = useRouter();
const auth = useAuthStore();
const toast = useToast();
const confirm = useConfirm();

const t = useTasks();

const statusOptions = [
  { label: 'Todo', value: 'Todo' },
  { label: 'In Progress', value: 'InProgress' },
  { label: 'Done', value: 'Done' },
] as const;

const isBusy = computed(() => t.loading.value || t.orgBootstrapping.value);
const canCreate = computed(() => !!t.activeOrgId.value);

const dialogVisible = ref(false);
const dialogMode = ref<'create' | 'edit'>('create');
const dialogError = ref('');
const selectedTask = ref<Partial<Task> | null>(null);

const dark = ref(isDarkMode());

function onToggleTheme() {
  dark.value = toggleTheme();
}

function logout() {
  auth.logout();
  router.replace('/login');
}

function openCreate() {
  dialogMode.value = 'create';
  dialogError.value = '';
  selectedTask.value = null;
  dialogVisible.value = true;
}

function openEdit(task: Task) {
  dialogMode.value = 'edit';
  dialogError.value = '';
  selectedTask.value = task;
  dialogVisible.value = true;
}

function confirmDelete(task: Task) {
  confirm.require({
    message: `Delete "${task.title}"?`,
    header: 'Confirm delete',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Delete',
    rejectLabel: 'Cancel',
    accept: async () => {
      try {
        await t.remove(task.id);
        toast.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Task deleted',
          life: 2000,
        });
      } catch (e: any) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: e?.response?.data?.message ?? e?.message ?? 'Delete failed',
          life: 3000,
        });
      }
    },
  });
}

async function onSubmitDialog(evt: any) {
  dialogError.value = '';
  t.setSaving(true);

  try {
    if (evt.mode === 'create') {
      // composable will use activeOrgId automatically
      await t.create(evt.data);
      toast.add({
        severity: 'success',
        summary: 'Created',
        detail: 'Task created',
        life: 2000,
      });
    } else {
      await t.update(String(evt.id), evt.data);
      toast.add({
        severity: 'success',
        summary: 'Saved',
        detail: 'Task updated',
        life: 2000,
      });
    }
    dialogVisible.value = false;
  } catch (e: any) {
    dialogError.value =
      e?.response?.data?.message ?? e?.message ?? 'Save failed';
  } finally {
    t.setSaving(false);
  }
}

onMounted(async () => {
  if (!auth.isAuthed) {
    router.replace('/login');
    return;
  }
  await t.load();
});
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--surface-ground);
  color: var(--text-color);
}

.shell {
  max-width: 1080px;
  margin: 0 auto;
  padding: 20px;
}

.topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}

.subtle {
  font-size: 13px;
  color: var(--text-color-secondary);
}

.right {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.card {
  border-radius: 18px;
  overflow: hidden;
  background: var(--surface-card);
  color: var(--text-color);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
}

.controls-wrap {
  padding: 12px;
  border-radius: 14px;
  background: var(--surface-section);
  border: 1px solid var(--surface-border);
}

.controls {
  display: grid;
  grid-template-columns: 1fr 200px auto;
  gap: 10px;
  align-items: center;
}

.search :deep(.p-inputtext) {
  width: 100%;
}

.status {
  width: 100%;
}

.mt {
  margin-top: 14px;
}

@media (max-width: 640px) {
  .controls {
    grid-template-columns: 1fr;
  }
}
</style>
