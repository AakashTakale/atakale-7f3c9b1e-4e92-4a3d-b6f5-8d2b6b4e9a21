import { computed, reactive, ref } from 'vue';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
  type TaskStatus,
} from '../app/api/tasks.api';
import { http } from '../app/api/http';

type MeResponse = { userId: string; email: string };
type SeedOrgResponse = { orgId: string; role: string };

export function useTasks() {
  const loading = ref(false);
  const saving = ref(false);
  const errorText = ref('');

  const orgBootstrapping = ref(false);
  const activeOrgId = ref<string>('');

  const tasks = ref<Task[]>([]);
  const query = ref('');
  const statusFilter = ref<TaskStatus | null>(null);

  const filteredTasks = computed(() => {
    const q = query.value.toLowerCase();
    return tasks.value.filter((t) => {
      const matchQuery = !q || (t.title ?? '').toLowerCase().includes(q);
      const matchStatus =
        !statusFilter.value || t.status === statusFilter.value;
      return matchQuery && matchStatus;
    });
  });

  async function ensureOrgId() {
    if (activeOrgId.value) return;

    const inferred = tasks.value[0]?.orgId;
    if (inferred) {
      activeOrgId.value = inferred;
      return;
    }

    orgBootstrapping.value = true;
    try {
      const me = await http.get<MeResponse>('/auth/me');
      const userId = me.data.userId;

      const seeded = await http.post<SeedOrgResponse>('/seed/org', { userId });
      activeOrgId.value = seeded.data.orgId;
    } finally {
      orgBootstrapping.value = false;
    }
  }

  async function load() {
    console.log('load() start');
    loading.value = true;
    try {
      tasks.value = await listTasks();
      console.log('listTasks ok', tasks.value.length);
      await ensureOrgId();
      console.log('ensureOrgId ok', activeOrgId.value);
    } catch (e) {
      console.log('load() error', e);
      throw e;
    } finally {
      loading.value = false;
      console.log('load() finally -> loading false');
    }
  }

  async function create(
    payload: Omit<Parameters<typeof createTask>[0], 'orgId'> & {
      orgId?: string;
    },
  ) {
    const orgId = payload.orgId || activeOrgId.value;
    if (!orgId) throw new Error('Org context missing');
    await createTask({ ...payload, orgId });
    await load();
  }

  async function update(id: string, payload: Parameters<typeof updateTask>[1]) {
    await updateTask(id, payload);
    await load();
  }

  async function remove(id: string) {
    await deleteTask(id);
    await load();
  }

  return {
    // state
    loading,
    saving,
    errorText,
    orgBootstrapping,
    activeOrgId,
    tasks,
    query,
    statusFilter,
    filteredTasks,

    // actions
    load,
    ensureOrgId,
    create,
    update,
    remove,

    // setters (if you want)
    setSaving: (v: boolean) => (saving.value = v),
  };
}
