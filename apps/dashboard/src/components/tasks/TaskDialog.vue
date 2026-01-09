<template>
  <Dialog
    v-model:visible="visibleProxy"
    :header="mode === 'create' ? 'New Task' : 'Edit Task'"
    modal
    :style="{ width: '520px', maxWidth: '92vw' }"
  >
    <div class="form">
      <Message
        v-if="mode === 'create' && !orgId"
        severity="warn"
        :closable="false"
      >
        Org context is missing. Click Refresh and try again.
      </Message>

      <div class="field">
        <label class="label">Title *</label>
        <InputText v-model.trim="draft.title" class="w-full" />
      </div>

      <div class="field">
        <label class="label">Description</label>
        <Textarea
          v-model="draft.description"
          rows="3"
          class="w-full"
          autoResize
        />
      </div>

      <div class="field-grid">
        <div class="field">
          <label class="label">Status</label>
          <Dropdown
            v-model="draft.status"
            :options="statusOptions"
            optionLabel="label"
            optionValue="value"
            class="w-full"
          />
        </div>

        <div class="field">
          <label class="label">Order</label>
          <InputNumber v-model="draft.order" class="w-full" :min="0" />
        </div>
      </div>

      <div class="field">
        <label class="label">Category</label>
        <InputText
          v-model.trim="draft.category"
          class="w-full"
          placeholder="e.g., Admin"
        />
      </div>

      <Message v-if="error" severity="error" :closable="false">
        {{ error }}
      </Message>
    </div>

    <template #footer>
      <Button label="Cancel" severity="secondary" @click="onCancel" />
      <Button
        :label="mode === 'create' ? 'Create' : 'Save'"
        icon="pi pi-check"
        @click="onSubmit"
        :disabled="!canSubmit || loading || (mode === 'create' && !orgId)"
        :loading="loading"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';

// PrimeVue
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import Dropdown from 'primevue/dropdown';
import InputNumber from 'primevue/inputnumber';
import Message from 'primevue/message';

import type { Task, TaskStatus } from '../../app/api/tasks.api';

type Mode = 'create' | 'edit';

const props = defineProps<{
  visible: boolean;
  mode: Mode;
  task?: Partial<Task> | null;
  orgId?: string; // required for create
  loading?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  (e: 'update:visible', v: boolean): void;
  (
    e: 'submit',
    payload: {
      mode: Mode;
      id?: string;
      data: {
        title: string;
        description: string | null;
        category: string | null;
        status: TaskStatus;
        order: number;
        orgId?: string;
      };
    },
  ): void;
  (e: 'cancel'): void;
}>();

const visibleProxy = computed({
  get: () => props.visible,
  set: (v) => emit('update:visible', v),
});

const statusOptions = [
  { label: 'Todo', value: 'Todo' },
  { label: 'In Progress', value: 'InProgress' },
  { label: 'Done', value: 'Done' },
] as const;

const draft = reactive({
  id: '' as string,
  title: '' as string,
  description: '' as string,
  category: '' as string,
  status: 'Todo' as TaskStatus,
  order: 0 as number,
});

// Initialize/refresh draft when opening or when task changes
watch(
  () => [props.visible, props.mode, props.task] as const,
  () => {
    if (!props.visible) return;

    const t = props.task ?? {};
    draft.id = String((t as any).id ?? '');
    draft.title = String(t.title ?? '');
    draft.description = String(t.description ?? '');
    draft.category = String(t.category ?? '');
    draft.status = (t.status as TaskStatus) ?? 'Todo';
    draft.order = typeof t.order === 'number' ? t.order : 0;
  },
  { immediate: true },
);

const canSubmit = computed(() => draft.title.trim().length > 0);

function onCancel() {
  visibleProxy.value = false;
  emit('cancel');
}

function onSubmit() {
  const data = {
    title: draft.title.trim(),
    description: draft.description?.trim() ? draft.description.trim() : null,
    category: draft.category?.trim() ? draft.category.trim() : null,
    status: draft.status,
    order: Number(draft.order ?? 0),
    orgId: props.mode === 'create' ? props.orgId : undefined,
  };

  emit('submit', {
    mode: props.mode,
    id: props.mode === 'edit' ? draft.id : undefined,
    data,
  });
}
</script>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.label {
  font-size: 13px;
  font-weight: 600;
  opacity: 0.9;
}

@media (max-width: 640px) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}
</style>
