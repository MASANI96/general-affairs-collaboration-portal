import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { TRANSFORM_PRESETS } from '../data/mockData';
import { TransformPreset, TransformPresetId } from '../types';
import { getCurrentDateTimeStamp, getCurrentTimeStamp } from '../utils/format';

type TransformMode = 'csv' | 'api';

interface ApiSyncResult {
  timestamp: string;
  count: number;
  lines: string[];
}

export function DataTransformView() {
  const [activePresetId, setActivePresetId] = useState<TransformPresetId>('attendance');
  const [mode, setMode] = useState<TransformMode>('csv');

  const [isTransforming, setIsTransforming] = useState(false);
  const [transformedMap, setTransformedMap] = useState<Record<string, boolean>>({});
  const [csvDownloadConfirmedMap, setCsvDownloadConfirmedMap] = useState<
    Record<string, boolean>
  >({});

  const [isSyncing, setIsSyncing] = useState(false);
  const [apiResults, setApiResults] = useState<Record<string, ApiSyncResult>>({});

  const preset: TransformPreset = useMemo(
    () =>
      TRANSFORM_PRESETS.find((item) => item.id === activePresetId) ??
      TRANSFORM_PRESETS[0],
    [activePresetId]
  );

  const isTransformed = Boolean(transformedMap[preset.id]);
  const isCsvDownloadConfirmed = Boolean(csvDownloadConfirmedMap[preset.id]);
  const apiResult = apiResults[preset.id];

  const handleSelectPreset = (id: TransformPresetId) => {
    setActivePresetId(id);
    setIsTransforming(false);
    setIsSyncing(false);
  };

  const handleRunTransform = () => {
    if (isTransforming) return;
    setIsTransforming(true);
    setCsvDownloadConfirmedMap((prev) => {
      const next = { ...prev };
      delete next[preset.id];
      return next;
    });
    window.setTimeout(() => {
      setTransformedMap((prev) => ({
        ...prev,
        [preset.id]: true,
      }));
      setIsTransforming(false);
    }, 400);
  };

  const handleResetTransform = () => {
    setTransformedMap((prev) => {
      const next = { ...prev };
      delete next[preset.id];
      return next;
    });
    setCsvDownloadConfirmedMap((prev) => {
      const next = { ...prev };
      delete next[preset.id];
      return next;
    });
  };

  const handleRunApiSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    window.setTimeout(() => {
      const ts = getCurrentTimeStamp();
      const fullTs = getCurrentDateTimeStamp();
      setApiResults((prev) => ({
        ...prev,
        [preset.id]: {
          timestamp: fullTs,
          count: preset.apiRecordCount,
          lines: [
            `[${ts}] 接続確認: ${preset.sourceSystem} → ${preset.targetSystem}`,
            ...preset.apiSampleLog.map((entry) => `[${ts}] ${entry}`),
            `[${ts}] 自動ルール適用: ${preset.apiRuleLabel}`,
            `[${ts}] ${preset.apiEndpoint} - ${preset.apiRecordCount}件の同期が完了しました`,
          ],
        },
      }));
      setIsSyncing(false);
    }, 550);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">
          システム間データ加工（マクロ／GAS代替 ＋ API自動同期）
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          形式がバラバラなCSVやExcelデータを、手作業の編集なしで取り込み用データへ自動整形・同期します。
        </p>
      </div>

      {/* Preset Switch Buttons */}
      <div
        className="grid grid-cols-1 gap-3 md:grid-cols-3"
        role="tablist"
        aria-label="加工業務プリセット切替"
      >
        {TRANSFORM_PRESETS.map((item, idx) => {
          const active = item.id === activePresetId;
          const prefix = idx === 0 ? '①' : idx === 1 ? '②' : '③';
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectPreset(item.id)}
              className={`flex flex-col items-start rounded-lg border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#14532D] bg-[#E8F5EE]'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <span
                className={`text-xs font-semibold ${
                  active ? 'text-[#14532D]' : 'text-[#64748B]'
                }`}
              >
                業務パターン {prefix}
              </span>
              <span className="mt-1 text-[14px] font-semibold text-[#1E293B]">
                {item.menuLabel}
              </span>
              <span className="mt-0.5 text-xs text-[#64748B]">{item.menuSub}</span>
            </button>
          );
        })}
      </div>

      {/* Main Container with Mode Toggle */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1E293B]">
              {preset.menuLabel}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">{preset.description}</p>
          </div>

          <div
            className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F1F5F9] p-1 self-start lg:self-auto"
            role="tablist"
            aria-label="加工・連携方式切替"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'csv'}
              onClick={() => setMode('csv')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'csv'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              モードA：CSV／Excel自動加工
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'api'}
              onClick={() => setMode('api')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'api'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              モードB：API自動同期
            </button>
          </div>
        </div>

        <div className="p-5">
          {mode === 'csv' ? (
            <div className="space-y-5">
              {/* Before: Raw Data Table */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#1E293B]">
                      加工前（元の生データ）
                    </span>
                    <span className="text-xs text-[#64748B]">
                      · {preset.sourceSystem}
                    </span>
                  </div>
                  <span className="text-xs text-[#64748B]">
                    ※ 灰色の「削除対象」列は変換時に自動で取り除かれます
                  </span>
                </div>

                <div className="overflow-x-auto rounded-md border border-[#E2E8F0]">
                  <table className="w-full min-w-[720px] border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                        {preset.rawColumns.map((col) => (
                          <th
                            key={col.key}
                            className={`px-3 py-2.5 font-semibold whitespace-nowrap ${
                              col.align === 'right'
                                ? 'text-right'
                                : col.align === 'center'
                                  ? 'text-center'
                                  : 'text-left'
                            } ${col.removed ? 'bg-[#F1F5F9] text-[#94A3B8]' : ''}`}
                          >
                            <span>{col.label}</span>
                            {col.removed && (
                              <span className="ml-1 text-[10px] font-normal">
                                (削除対象)
                              </span>
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] bg-white">
                      {preset.rawRows.map((row, rowIdx) => (
                        <tr key={`raw-${preset.id}-${rowIdx}`}>
                          {preset.rawColumns.map((col) => (
                            <td
                              key={`${col.key}-${rowIdx}`}
                              className={`px-3 py-2.5 whitespace-nowrap ${
                                col.align === 'right'
                                  ? 'text-right font-mono tabular-nums'
                                  : col.align === 'center'
                                    ? 'text-center'
                                    : 'text-left'
                              } ${
                                col.removed
                                  ? 'bg-[#F8FAFC] text-[#94A3B8] line-through'
                                  : 'text-[#1E293B]'
                              }`}
                            >
                              {row[col.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Bar between Before & After */}
              <div className="flex flex-col items-center justify-center gap-2.5 py-1">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRunTransform}
                    disabled={isTransforming}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B5E3A] disabled:bg-[#94A3B8] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isTransforming ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    {isTransforming
                      ? '自動加工ルールを適用中...'
                      : 'ワンクリックで自動加工を実行'}
                  </button>
                  {isTransformed && (
                    <button
                      type="button"
                      onClick={handleResetTransform}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      実行前に戻す
                    </button>
                  )}
                </div>
                <ArrowDown
                  className={`h-5 w-5 ${
                    isTransformed ? 'text-[#14532D]' : 'text-[#CBD5E1]'
                  }`}
                />
              </div>

              {/* After: Transformed Table */}
              {isTransformed ? (
                <div className="space-y-3">
                  <div className="flex flex-col gap-3 rounded-md border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#166534]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>加工後（システム取込用データ）を生成しました</span>
                      </div>
                      <p className="text-xs text-[#166534]">
                        出力先：{preset.targetSystem}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCsvDownloadConfirmedMap((prev) => ({
                          ...prev,
                          [preset.id]: true,
                        }))
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#14532D] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      取込用CSVをダウンロード（デモ）
                    </button>
                  </div>

                  {isCsvDownloadConfirmed && (
                    <div className="flex items-center gap-2 rounded-md border border-[#86EFAC] bg-[#F0FDF4] px-4 py-2.5 text-xs font-medium text-[#166534]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        出力イメージ確認済（本番環境ではこのまま会計／給与ソフトへ取り込めるCSVがダウンロードされます）
                      </span>
                    </div>
                  )}

                  {/* Applied Rules Strip */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#475569]">
                      自動処理された内容：
                    </span>
                    {preset.appliedRules.map((rule) => (
                      <span
                        key={rule}
                        className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#166534]"
                      >
                        <Check className="h-3 w-3 shrink-0" />
                        {rule}
                      </span>
                    ))}
                  </div>

                  <div className="overflow-x-auto rounded-md border border-[#BBF7D0]">
                    <table className="w-full min-w-[720px] border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#BBF7D0] bg-[#F4FAF6] text-[#14532D]">
                          {preset.transformedColumns.map((col) => (
                            <th
                              key={col.key}
                              className={`px-3 py-2.5 font-semibold whitespace-nowrap ${
                                col.align === 'right'
                                  ? 'text-right'
                                  : col.align === 'center'
                                    ? 'text-center'
                                    : 'text-left'
                              }`}
                            >
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] bg-white">
                        {preset.transformedRows.map((row, rowIdx) => (
                          <tr key={`after-${preset.id}-${rowIdx}`}>
                            {preset.transformedColumns.map((col) => {
                              const cell = row[col.key];
                              return (
                                <td
                                  key={`${col.key}-${rowIdx}`}
                                  className={`px-3 py-2.5 whitespace-nowrap ${
                                    col.align === 'right'
                                      ? 'text-right'
                                      : col.align === 'center'
                                        ? 'text-center'
                                        : 'text-left'
                                  } ${
                                    cell.mono ? 'font-mono tabular-nums' : ''
                                  } ${
                                    cell.highlighted
                                      ? 'bg-[#E8F5EE] font-semibold text-[#14532D]'
                                      : 'text-[#1E293B]'
                                  }`}
                                >
                                  {cell.value}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    ※ 淡い緑で表示されているセルが、元のデータから自動変換・計算・付与された項目です。
                  </p>
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-8 text-center">
                  <p className="text-sm font-medium text-[#475569]">
                    上の「ワンクリックで自動加工を実行」ボタンを押すと、加工後の取込用データが表示されます。
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    適用予定ルール：{preset.appliedRules.join(' / ')}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Note Box */}
              <div className="rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3.5 text-sm leading-relaxed text-[#334155]">
                ※連携元のシステムと連携先のシステムがAPIに対応している場合、加工ルールを裏側で自動適用したうえで、CSVのダウンロード・アップロード作業なしに直接同期できます。
              </div>

              {/* Simple Flow Diagram */}
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-11">
                  <div className="md:col-span-4 rounded-md border border-[#CBD5E1] bg-white px-4 py-4 text-center">
                    <div className="text-[11px] font-medium text-[#64748B]">連携元システム</div>
                    <div className="mt-1 text-sm font-bold text-[#1E293B]">
                      {preset.sourceSystem}
                    </div>
                  </div>

                  <div className="md:col-span-3 flex flex-col items-center justify-center gap-1 text-center">
                    <div className="flex items-center gap-1.5 text-[#14532D]">
                      <span className="hidden md:inline h-px w-5 bg-[#14532D]/50" />
                      <ArrowRight className="h-5 w-5 rotate-90 md:rotate-0 shrink-0" />
                    </div>
                    <span className="text-xs font-semibold text-[#14532D]">
                      自動変換ルール適用
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {preset.apiRuleLabel}
                    </span>
                  </div>

                  <div className="md:col-span-4 rounded-md border border-[#14532D]/40 bg-[#E8F5EE] px-4 py-4 text-center">
                    <div className="text-[11px] font-medium text-[#14532D]">連携先システム</div>
                    <div className="mt-1 text-sm font-bold text-[#14532D]">
                      {preset.targetSystem}
                    </div>
                  </div>
                </div>
              </div>

              {/* API Sync Action */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-[#64748B] tabular-nums">
                  対象件数：<strong className="font-semibold text-[#1E293B]">{preset.apiRecordCount}件</strong>
                  <span className="mx-2 text-[#CBD5E1]">|</span>
                  同期方式：ボタン実行または日次／月次自動スケジュール
                </div>
                <button
                  type="button"
                  onClick={handleRunApiSync}
                  disabled={isSyncing}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B5E3A] disabled:bg-[#94A3B8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSyncing ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  {isSyncing
                    ? 'API経由で同期中...'
                    : 'API経由でデータを自動同期する'}
                </button>
              </div>

              {/* Sync Result */}
              {apiResult && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-md border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-3">
                      <div className="text-[11px] text-[#166534]">同期ステータス</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#166534]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        同期完了（正常）
                      </div>
                    </div>
                    <div className="rounded-md border border-[#E2E8F0] bg-white px-4 py-3">
                      <div className="text-[11px] text-[#64748B]">処理件数</div>
                      <div className="mt-0.5 font-mono text-sm font-bold text-[#1E293B] tabular-nums">
                        {apiResult.count} 件（エラー 0件）
                      </div>
                    </div>
                    <div className="rounded-md border border-[#E2E8F0] bg-white px-4 py-3">
                      <div className="text-[11px] text-[#64748B]">同期日時</div>
                      <div className="mt-0.5 font-mono text-sm font-bold text-[#1E293B] tabular-nums">
                        {apiResult.timestamp}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border border-[#E2E8F0] bg-[#0F172A] px-4 py-3 font-mono text-xs leading-relaxed text-[#E2E8F0] tabular-nums">
                    <div className="mb-1 text-[11px] text-[#94A3B8]">実行ログ</div>
                    {apiResult.lines.map((line, idx) => (
                      <div key={`sync-line-${idx}`} className="text-[#86EFAC]">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
