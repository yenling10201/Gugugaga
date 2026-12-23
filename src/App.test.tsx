import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('Gugugaga 4-quadrant board UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('renders 4 quadrants, action guidance, and 4 sample tasks on first visit', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Gugugaga 四象限任務管理/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '緊急且重要' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '重要但不緊急' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '緊急但不重要' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '不急也不重要' })).toBeInTheDocument();

    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '一鍵清空範例' })).toBeInTheDocument();
  });

  it('clears sample data and allows restoring via Undo toast', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '一鍵清空範例' }));
    expect(screen.queryByText('完成本週核心專案交付簡報')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '一鍵清空範例' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '復原' }));
    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
  });

  it('validates and creates a new task in a target quadrant', async () => {
    const user = userEvent.setup();
    render(<App />);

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
    expect(within(q2Region).getByText('建立系統架構圖')).toBeInTheDocument();
    expect(within(q2Region).getByText('#架構')).toBeInTheDocument();
    expect(within(q2Region).getByText('#文件')).toBeInTheDocument();
  });

  it('supports editing, quick-moving, completing with undo, and deleting with undo', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: '編輯「整理手機截圖與書籤資料夾」' }),
    );
    const dialog = screen.getByRole('dialog', { name: '編輯任務' });
    const titleInput = within(dialog).getByLabelText(/任務標題/);
    await user.clear(titleInput);
    await user.type(titleInput, '斷捨離舊書籤');
    await user.click(within(dialog).getByRole('button', { name: '儲存變更' }));
    expect(screen.getByText('斷捨離舊書籤')).toBeInTheDocument();

    const moveSelect = screen.getByLabelText('移動「斷捨離舊書籤」至其他象限');
    await user.selectOptions(moveSelect, 'q1');
    const q1Region = document.querySelector('[data-quadrant="q1"]') as HTMLElement;
    expect(within(q1Region).getByText('斷捨離舊書籤')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: '標記「斷捨離舊書籤」為已完成' }),
    );
    expect(within(q1Region).queryByText('斷捨離舊書籤')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '復原' }));
    expect(within(q1Region).getByText('斷捨離舊書籤')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '刪除「斷捨離舊書籤」' }));
    expect(within(q1Region).queryByText('斷捨離舊書籤')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '復原' }));
    expect(within(q1Region).getByText('斷捨離舊書籤')).toBeInTheDocument();
  });

  it('filters tasks by keyword, tag, and due status, and resets cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('searchbox', { name: '搜尋任務' });
    await user.type(searchInput, '簡報');
    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
    expect(
      screen.queryByText('規劃下個月運動與讀書固定時段'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '清除篩選' }));
    expect(screen.getByText('規劃下個月運動與讀書固定時段')).toBeInTheDocument();

    const filterRegion = screen.getByRole('region', { name: '搜尋與篩選條件' });
    await user.click(within(filterRegion).getByRole('button', { name: '#健康' }));
    expect(screen.getByText('規劃下個月運動與讀書固定時段')).toBeInTheDocument();
    expect(
      screen.queryByText('完成本週核心專案交付簡報'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '清除篩選' }));
    await user.click(
      within(filterRegion).getByRole('button', { name: /3 天內到期/ }),
    );
    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
    expect(screen.getByText('回覆行政表單與訂購辦公室用品')).toBeInTheDocument();
    expect(screen.queryByText('整理手機截圖與書籤資料夾')).not.toBeInTheDocument();
  });

  it('manages completed history drawer with restore and clear-all', async () => {
    const user = userEvent.setup();
    render(<App />);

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
    expect(within(drawer).getByText('還沒有已完成的任務')).toBeInTheDocument();

    await user.click(within(drawer).getByRole('button', { name: '關閉已完成歷史' }));
    expect(screen.getByText('完成本週核心專案交付簡報')).toBeInTheDocument();
  });

  it('toggles stats panel and switches light/dark theme persistently', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '統計' }));
    const statsRegion = screen.getByRole('region', { name: '四象限任務分佈統計' });
    expect(within(statsRegion).getByText('各象限待辦分佈')).toBeInTheDocument();
    expect(within(statsRegion).getByText('進行中待辦')).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: '切換為深色模式' });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('gugugaga.theme.v1')).toBe('dark');
    expect(
      screen.getByRole('button', { name: '切換為淺色模式' }),
    ).toBeInTheDocument();
  });
});
