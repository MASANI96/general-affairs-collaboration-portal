import { useMemo, useState } from 'react';
import {
  FileText,
  CheckCircle2,
  ArrowRightLeft,
  Download,
  RefreshCw,
  Send,
  RotateCcw,
} from 'lucide-react';
import {
  AccountingFormat,
  DepartmentProject,
  JournalRow,
  ProjectStatus,
} from '../types';
import { calcTax10, formatYen, getCurrentTimeStamp } from '../utils/format';
import { InvoicePreviewModal } from './InvoicePreviewModal';

interface DepartmentSyncViewProps {
  projects: DepartmentProject[];
  onUpdateStatuses: (ids: string[], status: ProjectStatus) => void;
  onResetProjects: () => void;
}

type SyncMode = 'csv' | 'api';

function getStatusBadgeClass(status: ProjectStatus): string {
  if (status === '連携済' || status === 'API連携済') {
    return 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]';
  }
  return 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]';
}

export function DepartmentSyncView({
  projects,
  onUpdateStatuses,
  onResetProjects,
}: DepartmentSyncViewProps) {
  // Pre-select the 3 pending cases so the user can test immediately
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'gt-041',
    'gt-042',
    'rt-108',
  ]);
  const [previewProject, setPreviewProject] = useState<DepartmentProject | null>(null);

  const [syncMode, setSyncMode] = useState<SyncMode>('csv');
  const [accountingFormat, setAccountingFormat] = useState<AccountingFormat>('yayoi');
  const [isConverting, setIsConverting] = useState(false);
  const [convertedRows, setConvertedRows] = useState<JournalRow[] | null>(null);
  const [convertedFormatLabel, setConvertedFormatLabel] = useState<string>('');
  const [csvDownloadConfirmed, setCsvDownloadConfirmed] = useState(false);

  const [isSendingApi, setIsSendingApi] = useState(false);
  const [apiLogs, setApiLogs] = useState<string[]>([]);

  const selectedProjects = useMemo(
    () => projects.filter((p) => selectedIds.includes(p.id)),
    [projects, selectedIds]
  );

  const selectedTotalExcl = useMemo(
    () => selectedProjects.reduce((sum, p) => sum + p.amountExclTax, 0),
    [selectedProjects]
  );
  const selectedTotalTax = calcTax10(selectedTotalExcl);
  const selectedTotalIncl = selectedTotalExcl + selectedTotalTax;

  const allSelected =
    projects.length > 0 && projects.every((p) => selectedIds.includes(p.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(projects.map((p) => p.id));
    }
    setConvertedRows(null);
    setCsvDownloadConfirmed(false);
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setConvertedRows(null);
    setCsvDownloadConfirmed(false);
  };

  const handleConvertCsv = () => {
    if (selectedProjects.length === 0 || isConverting) return;
    setIsConverting(true);
    setConvertedRows(null);
    setCsvDownloadConfirmed(false);

    const targetLabel =
      accountingFormat === 'yayoi'
        ? '会計システム（弥生会計想定）'
        : '会計システム（freee会計想定）';

    window.setTimeout(() => {
      const rows: JournalRow[] = selectedProjects.map((proj) => {
        const total = proj.amountExclTax + calcTax10(proj.amountExclTax);
        return {
          date: proj.invoiceDate,
          debitAccount: '売掛金',
          debitSubAccount: proj.customerName.replace(/^(学校法人光学園|医療法人青葉会|株式会社)\s*/, ''),
          creditAccount: accountingFormat === 'yayoi' ? proj.creditAccount : '売上高',
          creditSubAccount: proj.subAccount,
          taxCategory: accountingFormat === 'yayoi' ? '課税売上10%' : '課税売上10%（内税）',
          department: proj.department === '造園（グリーンテック）' ? '10:造園' : '20:レンタル',
          amountInclTax: total,
          description: `${proj.projectNo} ${proj.customerName} ${proj.projectName}`,
        };
      });
      setConvertedRows(rows);
      setConvertedFormatLabel(targetLabel);
      setIsConverting(false);
    }, 500);
  };

  const handleSendApi = () => {
    if (selectedProjects.length === 0 || isSendingApi) return;
    setIsSendingApi(true);

    window.setTimeout(() => {
      const ts = getCurrentTimeStamp();
      const count = selectedProjects.length;
      const targetIds = selectedProjects.map((p) => p.id);
      onUpdateStatuses(targetIds, 'API連携済');
      setApiLogs((prev) => [
        `[${ts}] POST /api/v1/journals - ${count}件の仕訳データを正常に同期しました（合計 ${formatYen(selectedTotalIncl)} 税込）`,
        ...prev,
      ]);
      setIsSendingApi(false);
    }, 600);
  };

  const handleResetDemo = () => {
    onResetProjects();
    setSelectedIds(['gt-041', 'gt-042', 'rt-108']);
    setConvertedRows(null);
    setCsvDownloadConfirmed(false);
    setApiLogs([]);
  };

  const hasApiSynced = projects.some((p) => p.status === 'API連携済');

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">
            部門連携・請求／会計連携
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            造園・レンタル各部門の完了報告データを集約し、請求書発行から会計ソフトへの仕訳連携まで一括で行えます。
          </p>
        </div>
        {hasApiSynced && (
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            デモ状態を初期化する
          </button>
        )}
      </div>

      {/* Upper Section: Project List Table */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1E293B]">
              部門連携データ一覧
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              会計連携の対象にする案件をチェックボックスで選択してください。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] tabular-nums">
            <span>
              選択件数：<strong className="font-semibold text-[#1E293B]">{selectedProjects.length}</strong> / {projects.length}件
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#CBD5E1]">|</span>
            <span>
              税抜合計：<strong className="font-mono font-semibold text-[#1E293B]">{formatYen(selectedTotalExcl)}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#CBD5E1]">|</span>
            <span>
              税込合計：<strong className="font-mono font-semibold text-[#14532D]">{formatYen(selectedTotalIncl)}</strong>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="w-12 px-4 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="すべての案件を選択"
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#14532D] cursor-pointer"
                  />
                </th>
                <th className="px-3 py-3 text-left whitespace-nowrap">案件No.</th>
                <th className="px-3 py-3 text-left whitespace-nowrap">部門</th>
                <th className="px-3 py-3 text-left">顧客名 / 案件名</th>
                <th className="px-3 py-3 text-right whitespace-nowrap">税抜金額</th>
                <th className="px-3 py-3 text-left whitespace-nowrap">ステータス</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {projects.map((project) => {
                const isSelected = selectedIds.includes(project.id);
                return (
                  <tr
                    key={project.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-[#F4FAF6]' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <td className="px-4 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(project.id)}
                        aria-label={`${project.projectNo} を選択`}
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#14532D] cursor-pointer"
                      />
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs font-medium text-[#1E293B] whitespace-nowrap tabular-nums">
                      {project.projectNo}
                    </td>
                    <td className="px-3 py-3.5 text-[13px] text-[#475569] whitespace-nowrap">
                      {project.department}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-[#1E293B]">{project.customerName}</div>
                      <div className="text-xs text-[#64748B]">{project.projectName}</div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono font-semibold text-[#1E293B] whitespace-nowrap tabular-nums">
                      {formatYen(project.amountExclTax)}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${getStatusBadgeClass(project.status)}`}
                      >
                        {(project.status === '連携済' || project.status === 'API連携済') && (
                          <CheckCircle2 className="h-3 w-3 shrink-0" />
                        )}
                        {project.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPreviewProject(project)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition-colors hover:border-[#14532D] hover:bg-[#E8F5EE] hover:text-[#14532D] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        請求書プレビュー
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lower Section: Accounting Integration Area */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1E293B]">
              会計システム連携エリア
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              ご利用中の会計ソフトに合わせて、「CSV出力変換」または「API自動連携」をお選びください。
            </p>
          </div>

          {/* Mode Toggle Tabs */}
          <div
            className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F1F5F9] p-1 self-start lg:self-auto"
            role="tablist"
            aria-label="連携方式の切替"
          >
            <button
              type="button"
              role="tab"
              aria-selected={syncMode === 'csv'}
              onClick={() => setSyncMode('csv')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                syncMode === 'csv'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              モードA：CSV出力変換
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={syncMode === 'api'}
              onClick={() => setSyncMode('api')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                syncMode === 'api'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              モードB：API自動連携
            </button>
          </div>
        </div>

        <div className="p-5">
          {syncMode === 'csv' ? (
            <div className="space-y-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full sm:max-w-xs space-y-1.5">
                  <label
                    htmlFor="accounting-format"
                    className="block text-xs font-semibold text-[#475569]"
                  >
                    出力先フォーマット選択（既存会計ソフト向け）
                  </label>
                  <select
                    id="accounting-format"
                    value={accountingFormat}
                    onChange={(e) => {
                      setAccountingFormat(e.target.value as AccountingFormat);
                      setConvertedRows(null);
                      setCsvDownloadConfirmed(false);
                    }}
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
                  >
                    <option value="yayoi">会計システム（弥生会計想定）</option>
                    <option value="freee">会計システム（freee会計想定）</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleConvertCsv}
                  disabled={selectedProjects.length === 0 || isConverting}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B5E3A] disabled:cursor-not-allowed disabled:bg-[#94A3B8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isConverting ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {isConverting
                    ? 'CSV形式へ変換中...'
                    : `選択データを会計用CSV形式へ変換（${selectedProjects.length}件）`}
                </button>
              </div>

              {selectedProjects.length === 0 && (
                <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#64748B]">
                  上の一覧から1件以上の案件を選択すると、CSV変換を実行できます。
                </div>
              )}

              {convertedRows && (
                <div className="space-y-3">
                  <div className="flex flex-col gap-3 rounded-md border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-3 text-sm text-[#166534] sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>変換完了（Excelでの手作業加工不要）</span>
                      </div>
                      <p className="text-xs text-[#166534]">
                        出力形式：{convertedFormatLabel} · {convertedRows.length}仕訳
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCsvDownloadConfirmed(true)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#14532D] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      取込用CSVをダウンロード（デモ）
                    </button>
                  </div>

                  {csvDownloadConfirmed && (
                    <div className="flex items-center gap-2 rounded-md border border-[#86EFAC] bg-[#F0FDF4] px-4 py-2.5 text-xs font-medium text-[#166534]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        出力イメージ確認済（本番環境ではこのまま会計／給与ソフトへ取り込めるCSVがダウンロードされます）
                      </span>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-md border border-[#E2E8F0]">
                    <table className="w-full min-w-[840px] border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-semibold text-[#475569]">
                          <th className="px-3 py-2.5 text-left whitespace-nowrap">伝票日付</th>
                          <th className="px-3 py-2.5 text-left whitespace-nowrap">部門</th>
                          <th className="px-3 py-2.5 text-left whitespace-nowrap">借方勘定科目</th>
                          <th className="px-3 py-2.5 text-left whitespace-nowrap">貸方勘定科目</th>
                          <th className="px-3 py-2.5 text-left whitespace-nowrap">補助科目</th>
                          <th className="px-3 py-2.5 text-left whitespace-nowrap">税区分</th>
                          <th className="px-3 py-2.5 text-right whitespace-nowrap">金額（税込）</th>
                          <th className="px-3 py-2.5 text-left">摘要</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] bg-white">
                        {convertedRows.map((row, index) => (
                          <tr key={`journal-${index}`} className="hover:bg-[#F8FAFC]">
                            <td className="px-3 py-2.5 font-mono tabular-nums text-[#1E293B] whitespace-nowrap">
                              {row.date}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-[#475569] whitespace-nowrap">
                              {row.department}
                            </td>
                            <td className="px-3 py-2.5 bg-[#F4FAF6] font-medium text-[#14532D] whitespace-nowrap">
                              {row.debitAccount}
                            </td>
                            <td className="px-3 py-2.5 bg-[#F4FAF6] font-medium text-[#14532D] whitespace-nowrap">
                              {row.creditAccount}
                            </td>
                            <td className="px-3 py-2.5 text-[#475569] whitespace-nowrap">
                              {row.creditSubAccount}
                            </td>
                            <td className="px-3 py-2.5 text-[#475569] whitespace-nowrap">
                              {row.taxCategory}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-[#1E293B] whitespace-nowrap">
                              {formatYen(row.amountInclTax)}
                            </td>
                            <td className="px-3 py-2.5 text-[#475569]">{row.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Explanatory Callout */}
              <div className="rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3.5 text-sm leading-relaxed text-[#334155]">
                ※ご利用中の会計ソフトがAPI連携に対応している場合、CSVの書き出し・取り込み作業なしでボタン1つ（または夜間自動実行）で直接同期が可能です。
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1E293B]">
                    <ArrowRightLeft className="h-3.5 w-3.5 text-[#14532D]" />
                    連携対象：{selectedProjects.length}件
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    送信予定総額（税込）：{formatYen(selectedTotalIncl)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSendApi}
                  disabled={selectedProjects.length === 0 || isSendingApi}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B5E3A] disabled:cursor-not-allowed disabled:bg-[#94A3B8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSendingApi ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isSendingApi
                    ? '会計システムへ送信中...'
                    : '会計システムへAPI直接送信する'}
                </button>
              </div>

              {/* Execution Log */}
              {apiLogs.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-2.5 text-sm font-medium text-[#166534]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      API直接送信が完了しました。上の一覧ステータスが「API連携済」に更新されています。
                    </span>
                  </div>
                  <div className="rounded-md border border-[#E2E8F0] bg-[#0F172A] px-4 py-3 font-mono text-xs leading-relaxed text-[#E2E8F0] tabular-nums">
                    <div className="mb-1 text-[11px] text-[#94A3B8]">送信ログ</div>
                    {apiLogs.map((log, idx) => (
                      <div key={`api-log-${idx}`} className="text-[#86EFAC]">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <InvoicePreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}
