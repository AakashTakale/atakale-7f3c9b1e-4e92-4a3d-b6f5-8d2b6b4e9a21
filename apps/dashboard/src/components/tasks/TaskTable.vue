<template>
  <div>
    <div v-if="loading" class="mt">
      <div class="skeleton-row" v-for="n in 6" :key="n">
        <Skeleton height="1.25rem" class="w-full" />
      </div>
    </div>

    <div v-else>
      <div v-if="tasks.length === 0" class="empty">
        <i class="pi pi-inbox empty-icon"></i>
        <div class="empty-title">No tasks found</div>
        <div class="empty-sub">
          Create your first task, or adjust filters/search.
        </div>
        <Button
          label="Create a task"
          icon="pi pi-plus"
          @click="$emit('create')"
          :disabled="!canCreate"
        />
        <div v-if="!canCreate" class="empty-sub">
          Org context missing — click Refresh once.
        </div>
      </div>

      <DataTable
        v-else
        :value="tasks"
        dataKey="id"
        stripedRows
        responsiveLayout="scroll"
        sortMode="single"
        :sortField="sortField"
        :sortOrder="sortOrder"
        @sort="onSort"
      >
        <Column field="title" header="Title" sortable style="min-width: 18rem">
          <template #body="{ data }">
            <div class="title-cell">
              <div class="title-text">{{ data.title }}</div>
              <div class="title-sub" v-if="data.category || data.description">
                <span v-if="data.category" class="chip">{{
                  data.category
                }}</span>
                <span v-if="data.description" class="desc">{{
                  data.description
                }}</span>
              </div>
            </div>
          </template>
        </Column>

        <Column field="status" header="Status" sortable style="width: 10rem">
          <template #body="{ data }">
            <Tag :value="data.status" :severity="statusSeverity(data.status)" />
          </template>
        </Column>

        <Column field="order" header="Order" sortable style="width: 7rem" />

        <Column
          header="Actions"
          style="width: 7rem"
          bodyStyle="text-align:right"
        >
          <template #body="{ data }">
            <div class="actions">
              <Button
                icon="pi pi-pencil"
                severity="secondary"
                text
                @click="$emit('edit', data)"
                aria-label="Edit"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                @click="$emit('delete', data)"
                aria-label="Delete"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { DataTableSortEvent } from 'primevue/datatable';

import Button from 'primevue/button';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import Skeleton from 'primevue/skeleton';

import type { Task, TaskStatus } from '../../app/api/tasks.api';

const props = defineProps<{
  tasks: Task[];
  loading: boolean;
  canCreate: boolean;
  defaultSortField?: string;
  defaultSortOrder?: 1 | -1;
}>();

defineEmits<{
  (e: 'create'): void;
  (e: 'edit', task: Task): void;
  (e: 'delete', task: Task): void;
}>();

const sortField = ref(props.defaultSortField ?? 'order');
const sortOrder = ref<1 | -1>(props.defaultSortOrder ?? 1);

function onSort(e: DataTableSortEvent) {
  sortField.value = (e.sortField as any) || 'order';
  sortOrder.value = (e.sortOrder as any) || 1;
}

function statusSeverity(status: TaskStatus) {
  if (status === 'Done') return 'success';
  if (status === 'InProgress') return 'warning';
  return 'info';
}
</script>

<style scoped>
.mt {
  margin-top: 14px;
}

.skeleton-row {
  margin: 10px 0;
}

.empty {
  padding: 28px 14px;
  text-align: center;
  display: grid;
  gap: 8px;
  place-items: center;
}

.empty-icon {
  font-size: 32px;
  opacity: 0.35;
}

.empty-title {
  font-weight: 700;
  font-size: 16px;
}

.empty-sub {
  opacity: 0.7;
  font-size: 13px;
  max-width: 420px;
}

.title-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.title-text {
  font-weight: 600;
}

.title-sub {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.chip {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface-section);
  border: 1px solid var(--surface-border);
}

.desc {
  font-size: 12px;
  opacity: 0.75;
}

.actions {
  display: inline-flex;
  gap: 6px;
  justify-content: flex-end;
}
</style>
