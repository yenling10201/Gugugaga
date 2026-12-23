import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { getTodayLocalDate } from './domain/dueDate';
import { createSampleTasks } from './domain/seed';
import type { Task } from './domain/types';
import type { AuthController, AuthUserSummary } from './hooks/useAuth';
import type { CloudTaskRepository } from './storage/firestoreTaskRepository';

function createInMemoryCloudRepository(initialTasks: Task[] = []): CloudTaskRepository {
  let store = [...initialTasks];
  const listeners = new Set<(tasks: Task[]) => void>();

  const emit = () => {
    const snapshot = [...store];
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  return {
    subscribeTasks(_uid, onTasks) {
      listeners.add(onTasks);
      onTasks([...store]);
      return () => {
        listeners.delete(onTasks);
      };
    },
    async createTask(_uid, task) {
      store = [task, ...store.filter((item) => item.id !== task.id)];
      emit();
    },
    async updateTask(_uid, task) {
      store = store.map((item) => (item.id === task.id ? task : item));
      emit();
    },
    async deleteTask(taskId) {
      store = store.filter((item) => item.id !== taskId);
      emit();
    },
    async batchUpsertTasks(_uid, tasks) {
      const incomingIds = new Set(tasks.map((t) => t.id));
      store = [...tasks, ...store.filter((item) => !incomingIds.has(item.id))];
      emit();
    },
    async batchDeleteTasks(taskIds) {
      const ids = new Set(taskIds);
      store = store.filter((item) => !ids.has(item.id));
      emit();
    },
  };
}

function createMockAuth(
  user: AuthUserSummary | null,
  overrides: Partial<AuthController> = {},
): AuthController {
  return {
    user,
    authLoading: false,
    signingIn: false,
    authError: null,
    needsExternalBrowser: false,
    standaloneUrl: 'http://localhost:5173/',
    signIn: vi.fn(async () => user),
    signOut: vi.fn(async () => {}),
    clearAuthError: vi.fn(),
    ...overrides,
  };
}

const TEST_USER: AuthUserSummary = {
  uid: 'user-test-1',
  displayName: '測試工程師',
  email: 'engineer@example.com',
  photoURL: null,
};

describe('Gugugaga 4-quadrant cloud-synced board UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('shows preview board with 4 quadrants and prompts Google Sign-In on save when signed out', async () => {
    const user = userEvent.setup();
    const signInMock = vi.fn(async () => null);
    const auth = createMockAuth(null, { signIn: signInMock });
    const repo = createInMemoryCloudRepository();

    render(<App authController={auth} repository={repo} />);

    expect(
      screen.getByRole('heading', { name: /Gugugaga 四象限任務管理/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '緊急且重要' })).toBeInTheDocument();
    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Google 登入同步' })).toBeInTheDocument();

    // Deferred sign-in triggered when saving a new task while signed out
    await user.click(screen.getByRole('button', { name: '新增任務' }));
    const dialog = screen.getByRole('dialog', { name: '新增任務' });
    await user.type(within(dialog).getByLabelText(/任務標題/), '待同步雲端任務');
    await user.click(within(dialog).getByRole('button', { name: '新增任務' }));

    expect(signInMock).toHaveBeenCalledTimes(1);
  });

  it('shows Open in Browser fallback link when popup auth is blocked', () => {
    const auth = createMockAuth(null, {
      authError: '瀏覽器阻擋了登入視窗',
      needsExternalBrowser: true,
      standaloneUrl: 'https://gugugaga.example.run.app/',
    });
    const repo = createInMemoryCloudRepository();

    render(<App authController={auth} repository={repo} />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('瀏覽器阻擋了登入視窗');
    const link = within(alert).getByRole('link', {
      name: /Open in Browser to Sign In/i,
    });
    expect(link).toHaveAttribute('href', 'https://gugugaga.example.run.app/');
  });

  it('validates and creates a new task in cloud repository for signed-in user', async () => {
    const user = userEvent.setup();
    const auth = createMockAuth(TEST_USER);
    const repo = createInMemoryCloudRepository(
      createSampleTasks(getTodayLocalDate()),
    );

    render(<App authController={auth} repository={repo} />);
    expect(screen.getByText('雲端已同步')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: '在Q2 重要但不緊急新增任務' }),
    );

    const dialog = screen.getByRole('dialog', { name: '新增任務' });
    const submitBtn = within(dialog).getByRole('button', { name: '新增任務' });

    await user.click(submitBtn);
    expect(within(dialog).getByText('請輸入任務標題再儲存。')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/任務標題/), '建立系統架構圖');
    await user.type(within(dialog).getByLabelText(/標籤/), '架構, 文件');
    await user.type(within(dialog).getByLabelText(/備註/), '先畫資料流再補邊界');
    await user.click(submitBtn);

    const q2Region = document.querySelector('[data-quadrant="q2"]') as HTMLElement;
    expect(await within(q2Region).findByText('建立系統架構圖')).toBeInTheDocument();
    expect(within(q2Region).getByText('#架構')).toBeInTheDocument();
    expect(within(q2Region).getByText('#文件')).toBeInTheDocument();
  });

  it('supports editing, quick-moving, completing with undo, and deleting with undo in cloud mode', async () => {
    const user = userEvent.setup();
    const auth = createMockAuth(TEST_USER);
    const repo = createInMemoryCloudRepository(
      createSampleTasks(getTodayLocalDate()),
    );

    render(<App authController={auth} repository={repo} />);

    await user.click(
      screen.getByRole('button', { name: '編輯「整理手機截圖與書籤資料夾」' }),
    );
    const dialog = screen.getByRole('dialog', { name: '編輯任務' });
    const titleInput = within(dialog).getByLabelText(/任務標題/);
    await user.clear(titleInput);
    await user.type(titleInput, '斷捨離舊書籤');
    await user.click(within(dialog).getByRole('button', { name: '儲存變更' }));
    expect(await screen.findByText('斷捨離舊書籤')).toBeInTheDocument();

    const moveSelect = screen.getByLabelText('移動「斷捨離舊書籤」至其他象限');
    await user.selectOptions(moveSelect, 'q1');
    const q1Region = document.querySelector('[data-quadrant="q1"]') as HTMLElement;
    expect(await within(q1Region).findByText('斷捨離舊書籤')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: '標記「斷捨離舊書籤」為已完成' }),
    );
    expect(within(q1Region).queryByText('斷捨離舊書籤')).not.toBeInTheDocument();

    await user.click(await screen.findByRole('button', { name: '復原' }));
    expect(await within(q1Region).findByText('斷捨離舊書籤')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '刪除「斷捨離舊書籤」' }));
    expect(within(q1Region).queryByText('斷捨離舊書籤')).not.toBeInTheDocument();

    await user.click(await screen.findByRole('button', { name: '復原' }));
    expect(await within(q1Region).findByText('斷捨離舊書籤')).toBeInTheDocument();
  });

  it('filters tasks, manages completed drawer, toggles stats, and switches theme', async () => {
    const user = userEvent.setup();
    const auth = createMockAuth(TEST_USER);
    const repo = createInMemoryCloudRepository(
      createSampleTasks(getTodayLocalDate()),
    );

    render(<App authController={auth} repository={repo} />);

    // Search & filter
    const searchInput = screen.getByRole('searchbox', { name: '搜尋任務' });
    await user.type(searchInput, '簡報');
    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
    expect(
      screen.queryByText('規劃下個月運動與讀書固定時段'),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '清除篩選' }));

    // Complete & restore from CompletedDrawer
    await user.click(
      screen.getByRole('button', {
        name: '標記「完成本週核心專案交付簡報」為已完成',
      }),
    );
    await user.click(screen.getByRole('button', { name: /^已完成/ }));
    const drawer = screen.getByRole('dialog', { name: '已完成歷史' });
    expect(
      within(drawer).getByText('完成本週核心專案交付簡報'),
    ).toBeInTheDocument();

    await user.click(
      within(drawer).getByRole('button', {
        name: '還原「完成本週核心專案交付簡報」回Q1',
      }),
    );
    expect(
      await within(drawer).findByText('還沒有已完成的任務'),
    ).toBeInTheDocument();
    await user.click(within(drawer).getByRole('button', { name: '關閉已完成歷史' }));

    // Stats panel & dark theme
    await user.click(screen.getByRole('button', { name: '統計' }));
    expect(
      screen.getByRole('region', { name: '四象限任務分佈統計' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '切換為深色模式' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('gugugaga.theme.v1')).toBe('dark');
  });
});
