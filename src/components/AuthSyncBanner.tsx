import {
  AlertCircle,
  Cloud,
  ExternalLink,
  LogIn,
  Sparkles,
  X,
} from 'lucide-react';
import type { AuthController } from '../hooks/useAuth';

export interface AuthSyncBannerProps {
  auth: AuthController;
  isPreviewMode: boolean;
  isCloudSyncing: boolean;
  totalTasks: number;
  syncError: string | null;
  onSeedSamples: () => void;
  onClearSyncError: () => void;
}

export function AuthSyncBanner({
  auth,
  isPreviewMode,
  isCloudSyncing,
  totalTasks,
  syncError,
  onSeedSamples,
  onClearSyncError,
}: AuthSyncBannerProps) {
  return (
    <div className="space-y-2.5">
      {(auth.authError || syncError) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFB5BA] bg-[#F5E2E4] px-4 py-3 text-sm text-[#7D2E38] dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p>{auth.authError ?? syncError}</p>
              {auth.needsExternalBrowser && (
                <a
                  href={auth.standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-80"
                >
                  <span>Open in Browser to Sign In（在新分頁開啟以登入）</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              auth.clearAuthError();
              onClearSyncError();
            }}
            aria-label="關閉錯誤提示"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-[#EBD0D3] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8B323D] dark:hover:bg-rose-900/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {isPreviewMode && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFD5C5] bg-[#FAF6EE] px-4 py-3 text-sm shadow-[0_1px_2px_rgba(74,54,42,0.05)] dark:border-stone-800 dark:bg-[#191b1f]"
        >
          <div className="flex items-center gap-2.5 text-[#4E3F35] dark:text-stone-200">
            <Cloud
              className="h-4 w-4 shrink-0 text-[#5F8065] dark:text-[#8CB393]"
              aria-hidden="true"
            />
            <span>
              目前為示範預覽模式。登入 Google 帳號後，所有新增與拖拉變更將自動在手機、平板與電腦間即時同步。
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {auth.needsExternalBrowser && (
              <a
                href={auth.standaloneUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#D5C8B5] bg-[#F3ECE1] px-3 py-1.5 text-xs font-semibold text-[#4E3F35] transition-colors hover:bg-[#EAE0D0] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                <span>Open in Browser to Sign In</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              disabled={auth.signingIn}
              onClick={() => {
                void auth.signIn();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5A3F2E] px-3 py-1.5 text-xs font-semibold text-[#FAF6EE] transition-colors hover:bg-[#493224] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{auth.signingIn ? '登入中…' : 'Google 登入同步'}</span>
            </button>
          </div>
        </div>
      )}

      {!isPreviewMode && !isCloudSyncing && totalTasks === 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFD5C5] bg-[#FAF6EE] px-4 py-3 text-sm shadow-[0_1px_2px_rgba(74,54,42,0.05)] dark:border-stone-800 dark:bg-[#191b1f]"
        >
          <div className="flex items-center gap-2 text-[#4E3F35] dark:text-stone-200">
            <Sparkles
              className="h-4 w-4 shrink-0 text-[#B67B48] dark:text-[#D49B68]"
              aria-hidden="true"
            />
            <span>
              你的雲端四象限清單目前是空的，可以直接新增任務，或載入 4 筆示範任務快速體驗。
            </span>
          </div>
          <button
            type="button"
            onClick={onSeedSamples}
            className="shrink-0 rounded-lg border border-[#D5C8B5] bg-[#F3ECE1] px-3 py-1.5 text-xs font-semibold text-[#4E3F35] transition-colors hover:bg-[#EAE0D0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            載入 4 筆範例任務
          </button>
        </div>
      )}
    </div>
  );
}
