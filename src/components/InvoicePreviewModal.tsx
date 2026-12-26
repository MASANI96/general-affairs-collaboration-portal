import { useEffect, useState } from 'react';
import { X, FileText, Printer, Info } from 'lucide-react';
import { DepartmentProject } from '../types';
import { COMPANY_INFO } from '../data/mockData';
import { calcTax10, formatNumber, formatYen } from '../utils/format';

interface InvoicePreviewModalProps {
  project: DepartmentProject | null;
  onClose: () => void;
}

export function InvoicePreviewModal({ project, onClose }: InvoicePreviewModalProps) {
  const [showPrintNotice, setShowPrintNotice] = useState(false);

  useEffect(() => {
    setShowPrintNotice(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const subtotal = project.amountExclTax;
  const tax = calcTax10(subtotal);
  const totalInclTax = subtotal + tax;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[780px] flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F7F9F8]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-[#14532D]" />
            <h2
              id="invoice-modal-title"
              className="truncate text-[15px] font-semibold text-[#1E293B]"
            >
              請求書プレビュー（{project.invoiceNo}）
            </h2>
            <span className="hidden text-xs text-[#64748B] sm:inline">
              · {project.projectNo}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPrintNotice(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F7F9F8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[#64748B]" />
              印刷イメージ
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="プレビューを閉じる"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#1E293B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subtle Demo Print Notice */}
        {showPrintNotice && (
          <div className="flex items-center justify-between gap-3 border-b border-[#C6E6D3] bg-[#E8F5EE] px-5 py-2 text-xs text-[#14532D]">
            <div className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>デモモードのため実際の印刷・PDF保存は行いません</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPrintNotice(false)}
              aria-label="案内を閉じる"
              className="text-[#14532D]/70 hover:text-[#14532D] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Scrollable Paper Area */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-[680px] border border-[#CBD5E1] bg-white px-6 py-8 sm:px-10 sm:py-10 text-[#1E293B]">
            {/* Title */}
            <div className="border-b-2 border-[#14532D] pb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
              <h3 className="text-2xl font-bold tracking-[0.28em] text-[#1E293B]">
                御請求書
              </h3>
              <div className="text-left sm:text-right text-xs text-[#64748B] space-y-0.5 tabular-nums">
                <p>請求書番号：{project.invoiceNo}</p>
                <p>発行日：{project.invoiceDate}</p>
                <p>案件番号：{project.projectNo}</p>
              </div>
            </div>

            {/* Recipient & Issuer */}
            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-12">
              <div className="sm:col-span-7 space-y-2">
                <p className="text-xs text-[#64748B]">{project.customerAddress}</p>
                <p className="border-b border-[#1E293B] pb-1.5 text-lg font-semibold text-[#1E293B]">
                  {project.customerName}
                  <span className="ml-2 text-sm font-normal">御中</span>
                </p>
                <p className="pt-2 text-xs text-[#64748B]">
                  下記の通りご請求申し上げます。
                </p>
                <div className="pt-1 text-sm space-y-1">
                  <p>
                    <span className="text-[#64748B]">件名：</span>
                    <span className="font-medium text-[#1E293B]">{project.projectName}</span>
                  </p>
                  <p className="tabular-nums">
                    <span className="text-[#64748B]">お支払期限：</span>
                    <span className="font-medium text-[#1E293B]">{project.dueDate}</span>
                  </p>
                </div>
              </div>

              {/* Issuer + Square Seal */}
              <div className="sm:col-span-5 relative text-xs leading-relaxed text-[#1E293B]">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[#14532D]">{COMPANY_INFO.name}</p>
                    <p className="text-[#64748B]">{COMPANY_INFO.department}</p>
                    <p className="pt-1">{COMPANY_INFO.zip}</p>
                    <p>{COMPANY_INFO.address}</p>
                    <p className="tabular-nums">TEL：{COMPANY_INFO.tel}</p>
                    <p className="tabular-nums">FAX：{COMPANY_INFO.fax}</p>
                    <p className="pt-0.5 font-mono text-[11px] text-[#64748B]">
                      登録番号：{COMPANY_INFO.registrationNo}
                    </p>
                  </div>
                  {/* Square Hanko-style border frame */}
                  <div
                    className="shrink-0 select-none border-2 border-[#B91C1C]/75 p-0.5 font-serif text-[10px] font-semibold leading-none text-[#B91C1C]/85"
                    aria-label="株式会社グリーンテック 社印"
                  >
                    <div
                      className="flex h-[58px] w-[58px] flex-col items-center justify-center gap-1 border border-[#B91C1C]/50 px-1 py-1 tracking-[0.06em]"
                      style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}
                    >
                      <span>株式会社</span>
                      <span>グリーン</span>
                      <span>テック印</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Grand Total Strip */}
            <div className="mt-7 flex flex-wrap items-baseline justify-between gap-2 border border-[#14532D]/30 bg-[#E8F5EE] px-5 py-3.5">
              <span className="text-sm font-medium text-[#14532D]">
                ご請求金額（税込）
              </span>
              <span className="font-mono text-2xl font-bold text-[#14532D] tabular-nums">
                {formatYen(totalInclTax)}
                <span className="ml-1 text-sm font-normal">-</span>
              </span>
            </div>

            {/* Line Items Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-y border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                    <th className="px-3 py-2.5 text-left">摘要・品目</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">数量</th>
                    <th className="px-3 py-2.5 text-center whitespace-nowrap">単位</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">単価（税抜）</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">金額（税抜）</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {project.lineItems.map((item, idx) => (
                    <tr key={`${project.id}-item-${idx}`}>
                      <td className="px-3 py-3 text-[#1E293B]">{item.name}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-[#1E293B]">
                        {formatNumber(item.quantity)}
                      </td>
                      <td className="px-3 py-3 text-center text-[#64748B]">{item.unit}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-[#1E293B]">
                        {formatYen(item.unitPrice)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums font-medium text-[#1E293B]">
                        {formatYen(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subtotals */}
            <div className="mt-5 flex justify-end">
              <dl className="w-full max-w-[280px] divide-y divide-[#E2E8F0] border border-[#E2E8F0] text-sm">
                <div className="flex items-center justify-between px-4 py-2">
                  <dt className="text-[#64748B]">小計（税抜）</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#1E293B]">
                    {formatYen(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-4 py-2">
                  <dt className="text-[#64748B]">消費税（10%）</dt>
                  <dd className="font-mono tabular-nums text-[#1E293B]">
                    {formatYen(tax)}
                  </dd>
                </div>
                <div className="flex items-center justify-between bg-[#F8FAFC] px-4 py-2.5">
                  <dt className="font-semibold text-[#1E293B]">合計（税込）</dt>
                  <dd className="font-mono tabular-nums font-bold text-[#14532D]">
                    {formatYen(totalInclTax)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Bank Info & Remarks */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2 text-xs">
              <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1">
                <p className="font-semibold text-[#1E293B]">お振込先</p>
                <p className="text-[#475569]">
                  {COMPANY_INFO.bankName} {COMPANY_INFO.branchName}
                </p>
                <p className="font-mono tabular-nums text-[#475569]">
                  {COMPANY_INFO.accountType} {COMPANY_INFO.accountNumber}
                </p>
                <p className="text-[#475569]">口座名義：{COMPANY_INFO.accountHolder}</p>
              </div>
              <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1">
                <p className="font-semibold text-[#1E293B]">備考</p>
                <p className="text-[#475569] leading-relaxed">
                  {project.note}
                </p>
                <p className="text-[#64748B]">
                  ※ 振込手数料は貴社ご負担にてお願い申し上げます。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
