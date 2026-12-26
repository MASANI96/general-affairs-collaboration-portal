import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Link2,
  Send,
  FileCheck2,
  RotateCcw,
} from 'lucide-react';
import { VENDOR_INVOICE_SAMPLES, COMPANY_INFO } from '../data/mockData';
import { VendorInvoiceSample } from '../types';
import {
  calcTax10,
  formatNumber,
  formatSignedYen,
  formatYen,
  getCurrentTimeStamp,
} from '../utils/format';

export function InvoiceMatchingView() {
  const [activeId, setActiveId] = useState<string>(VENDOR_INVOICE_SAMPLES[0].id);
  const [approvedIds, setApprovedIds] = useState<Record<string, string>>({});
  const [linkedMap, setLinkedMap] = useState<Record<string, boolean>>({});
  const [memoDraft, setMemoDraft] = useState<string>(
    '真砂土の単価が見積（¥28,000/車）と請求（¥37,000/車）で相違しています。変更承認の有無をご確認ください。'
  );
  const [inquirySentMap, setInquirySentMap] = useState<
    Record<string, { memo: string; time: string }>
  >({});

  const sample: VendorInvoiceSample = useMemo(
    () =>
      VENDOR_INVOICE_SAMPLES.find((item) => item.id === activeId) ??
      VENDOR_INVOICE_SAMPLES[0],
    [activeId]
  );

  const totals = useMemo(() => {
    const quoteSubtotal = sample.items.reduce((sum, i) => sum + i.quoteAmount, 0);
    const invoiceSubtotal = sample.items.reduce((sum, i) => sum + i.invoiceAmount, 0);
    const diffExcl = invoiceSubtotal - quoteSubtotal;
    const invoiceTax = calcTax10(invoiceSubtotal);
    const invoiceTotal = invoiceSubtotal + invoiceTax;
    const quoteTax = calcTax10(quoteSubtotal);
    const quoteTotal = quoteSubtotal + quoteTax;
    return {
      quoteSubtotal,
      invoiceSubtotal,
      diffExcl,
      invoiceTax,
      invoiceTotal,
      quoteTotal,
    };
  }, [sample]);

  const isLinked = Boolean(linkedMap[sample.id]);
  const isApproved = Boolean(approvedIds[sample.id]);
  const inquirySent = inquirySentMap[sample.id];

  // Effective state after user actions
  const effectiveOk =
    sample.kind === 'match' || (sample.kind === 'unlinked' && isLinked);
  const effectiveProjectNo =
    sample.projectNoOnInvoice ??
    (isLinked && sample.candidateProject ? sample.candidateProject.projectNo : null);

  const handleApprove = () => {
    setApprovedIds((prev) => ({
      ...prev,
      [sample.id]: getCurrentTimeStamp(),
    }));
  };

  const handleLinkProject = () => {
    setLinkedMap((prev) => ({
      ...prev,
      [sample.id]: true,
    }));
  };

  const handleSendInquiry = () => {
    if (!memoDraft.trim()) return;
    setInquirySentMap((prev) => ({
      ...prev,
      [sample.id]: {
        memo: memoDraft.trim(),
        time: getCurrentTimeStamp(),
      },
    }));
  };

  const handleResetCurrent = () => {
    setApprovedIds((prev) => {
      const next = { ...prev };
      delete next[sample.id];
      return next;
    });
    setLinkedMap((prev) => {
      const next = { ...prev };
      delete next[sample.id];
      return next;
    });
    setInquirySentMap((prev) => {
      const next = { ...prev };
      delete next[sample.id];
      return next;
    });
  };

  const hasStateChange = isApproved || isLinked || Boolean(inquirySent);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">
            仕入先請求書の自動照合
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            紙・PDFで届く仕入先請求書を読み取り、社内の見積・発注データと自動で突き合わせて差額や記載漏れを確認できます。
          </p>
        </div>
        {hasStateChange && (
          <button
            type="button"
            onClick={handleResetCurrent}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            このサンプルを初期状態に戻す
          </button>
        )}
      </div>

      {/* Quick Demo Switch Cards */}
      <div
        className="grid grid-cols-1 gap-3 md:grid-cols-3"
        role="tablist"
        aria-label="照合サンプル切替"
      >
        {VENDOR_INVOICE_SAMPLES.map((item) => {
          const active = item.id === activeId;
          const itemLinked = Boolean(linkedMap[item.id]);
          const itemApproved = Boolean(approvedIds[item.id]);
          const itemResolvedOk =
            item.kind === 'match' || (item.kind === 'unlinked' && itemLinked);

          const icon =
            item.kind === 'discrepancy' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#991B1B]" />
            ) : itemResolvedOk ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#166534]" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#92400E]" />
            );

          const statusText = itemApproved
            ? '承認済'
            : item.kind === 'unlinked' && itemLinked
              ? '紐付け済・OK'
              : item.shortLabel;

          const statusColor =
            item.kind === 'discrepancy'
              ? 'text-[#991B1B]'
              : itemResolvedOk
                ? 'text-[#166534]'
                : 'text-[#92400E]';

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(item.id)}
              className={`flex flex-col items-start rounded-lg border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#14532D] bg-[#E8F5EE]'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <div className={`flex w-full items-center gap-1.5 text-xs font-semibold ${statusColor}`}>
                {icon}
                <span className="truncate">{statusText}</span>
              </div>
              <div className="mt-1.5 text-[15px] font-semibold text-[#1E293B]">
                {item.tabTitle}
              </div>
              <div className="mt-0.5 text-xs text-[#64748B]">{item.tabSummary}</div>
            </button>
          );
        })}
      </div>

      {/* Main Split View: Paper Invoice (45%) | Auto Matching Result (55%) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Left Column: Received Paper/PDF Invoice */}
        <section className="lg:col-span-5 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-[#475569]">
            <span className="font-semibold">届いた請求書プレビュー（PDF／紙スキャン風）</span>
            <span className="font-mono text-[#64748B] tabular-nums">{sample.invoiceNo}</span>
          </div>

          <div className="rounded border border-[#CBD5E1] bg-white p-5 sm:p-6 text-[#1E293B]">
            {/* Paper Top */}
            <div className="flex items-start justify-between gap-3 border-b border-[#1E293B] pb-3">
              <div>
                <h2 className="text-lg font-bold tracking-[0.2em] text-[#1E293B]">
                  請求書
                </h2>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  発行日：{sample.issueDate}
                </p>
              </div>
              <div className="text-right text-[11px] leading-relaxed text-[#475569]">
                <p className="text-xs font-bold text-[#1E293B]">{sample.vendorName}</p>
                <p>{sample.vendorAddress}</p>
                <p className="font-mono text-[#64748B]">
                  登録番号：{sample.vendorRegistrationNo}
                </p>
              </div>
            </div>

            {/* Recipient + Project Number Field */}
            <div className="mt-4 flex flex-wrap items-start justify-between gap-2 text-xs">
              <div>
                <p className="text-sm font-semibold text-[#1E293B]">
                  {COMPANY_INFO.name} 御中
                </p>
                <p className="mt-1 text-[#64748B] tabular-nums">
                  お支払期限：{sample.dueDate}
                </p>
                <p className="text-[#64748B] tabular-nums">
                  納品日：{sample.deliveryDate}（{sample.siteArea}）
                </p>
              </div>

              <div
                className={`rounded border px-2.5 py-1.5 text-[11px] ${
                  effectiveProjectNo
                    ? isLinked && sample.kind === 'unlinked'
                      ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#166534]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
                    : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                }`}
              >
                <span className="font-semibold">案件番号：</span>
                <span className="font-mono tabular-nums">
                  {effectiveProjectNo ?? '（記載なし）'}
                </span>
              </div>
            </div>

            {/* Invoice Total Strip */}
            <div className="mt-4 flex items-baseline justify-between border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <span className="text-xs font-medium text-[#475569]">ご請求金額（税込）</span>
              <span className="font-mono text-lg font-bold text-[#1E293B] tabular-nums">
                {formatYen(totals.invoiceTotal)}
              </span>
            </div>

            {/* Line Items */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-y border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]">
                    <th className="px-2 py-2 text-left">品目</th>
                    <th className="px-1.5 py-2 text-right whitespace-nowrap">数量</th>
                    <th className="px-1.5 py-2 text-right whitespace-nowrap">単価</th>
                    <th className="px-2 py-2 text-right whitespace-nowrap">金額</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {sample.items.map((item) => {
                    const hasDiff = item.invoiceAmount !== item.quoteAmount;
                    return (
                      <tr
                        key={item.id}
                        className={
                          hasDiff
                            ? 'bg-[#FEF2F2] outline outline-1 -outline-offset-1 outline-[#FCA5A5]'
                            : ''
                        }
                      >
                        <td className="px-2 py-2.5">
                          <div className="font-medium text-[#1E293B]">{item.itemName}</div>
                          <div className="text-[11px] text-[#64748B]">{item.spec}</div>
                          {hasDiff && (
                            <div className="mt-0.5 text-[11px] font-semibold text-[#991B1B]">
                              ※ 発注単価と差異あり（{formatYen(item.quoteUnitPrice)} → {formatYen(item.invoiceUnitPrice)}）
                            </div>
                          )}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-mono tabular-nums whitespace-nowrap align-top">
                          {formatNumber(item.invoiceQty)}
                          {item.unit}
                        </td>
                        <td
                          className={`px-1.5 py-2.5 text-right font-mono tabular-nums whitespace-nowrap align-top ${
                            hasDiff ? 'font-bold text-[#991B1B]' : 'text-[#1E293B]'
                          }`}
                        >
                          {formatYen(item.invoiceUnitPrice)}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-right font-mono tabular-nums whitespace-nowrap align-top font-semibold ${
                            hasDiff ? 'text-[#991B1B]' : 'text-[#1E293B]'
                          }`}
                        >
                          {formatYen(item.invoiceAmount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Paper Subtotals */}
            <div className="mt-4 flex justify-end">
              <dl className="w-48 space-y-1 border-t border-[#E2E8F0] pt-2.5 text-xs">
                <div className="flex justify-between text-[#475569]">
                  <dt>小計（税抜）</dt>
                  <dd className="font-mono tabular-nums">{formatYen(totals.invoiceSubtotal)}</dd>
                </div>
                <div className="flex justify-between text-[#475569]">
                  <dt>消費税（10%）</dt>
                  <dd className="font-mono tabular-nums">{formatYen(totals.invoiceTax)}</dd>
                </div>
                <div className="flex justify-between border-t border-[#CBD5E1] pt-1.5 text-sm font-bold text-[#1E293B]">
                  <dt>合計（税込）</dt>
                  <dd className="font-mono tabular-nums">{formatYen(totals.invoiceTotal)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Right Column: Auto Matching Result & Actions */}
        <section className="lg:col-span-7 space-y-5">
          {/* Status Banner */}
          {effectiveOk ? (
            <div className="flex items-start gap-3 rounded-lg border border-[#BBF7D0] bg-[#ECFDF5] px-5 py-4 text-[#166534]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-[15px] font-bold">
                  照合OK：見積・発注金額と完全一致しています（承認可能）
                </p>
                <p className="text-xs text-[#166534]/90">
                  参照発注番号：{sample.quoteNo} · 案件番号：{effectiveProjectNo}
                  {sample.kind === 'unlinked' && isLinked ? '（手動紐付け済）' : ''}
                </p>
              </div>
            </div>
          ) : sample.kind === 'discrepancy' ? (
            <div className="flex items-start gap-3 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-5 py-4 text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-[15px] font-bold">
                  要確認：見積・発注金額より {formatYen(totals.diffExcl)}（税抜）超過しています
                </p>
                <p className="text-xs text-[#991B1B]/90">
                  {sample.summaryNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] px-5 py-4 text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-[15px] font-bold">
                  要確認：請求書に案件番号の記載がありません（候補案件あり）
                </p>
                <p className="text-xs text-[#92400E]/90">
                  {sample.summaryNote}
                </p>
              </div>
            </div>
          )}

          {/* Comparison Table Card */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
              <div>
                <h2 className="text-[15px] font-semibold text-[#1E293B]">
                  自動読み取り ＆ 見積・発注データ突合結果
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  発注番号 <span className="font-mono">{sample.quoteNo}</span> と明細ごとに金額を比較しています。
                </p>
              </div>
              <div className="text-xs text-[#64748B] tabular-nums">
                発注税抜計：<strong className="font-mono text-[#1E293B]">{formatYen(totals.quoteSubtotal)}</strong>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                    <th className="px-4 py-2.5 text-left">品目名</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">発注/見積金額</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">請求書読取金額</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">差額</th>
                    <th className="px-4 py-2.5 text-center whitespace-nowrap">判定</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {sample.items.map((item) => {
                    const diff = item.invoiceAmount - item.quoteAmount;
                    const mismatch = diff !== 0;
                    return (
                      <tr key={item.id} className={mismatch ? 'bg-[#FEF2F2]/70' : ''}>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#1E293B]">{item.itemName}</div>
                          <div className="text-xs text-[#64748B] tabular-nums">
                            {formatNumber(item.invoiceQty)}
                            {item.unit} × {formatYen(item.invoiceUnitPrice)}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#475569] whitespace-nowrap">
                          {formatYen(item.quoteAmount)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                            mismatch ? 'text-[#991B1B]' : 'text-[#1E293B]'
                          }`}
                        >
                          {formatYen(item.invoiceAmount)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                            mismatch ? 'text-[#991B1B]' : 'text-[#64748B]'
                          }`}
                        >
                          {formatSignedYen(diff)}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {mismatch ? (
                            <span className="inline-flex items-center gap-1 rounded border border-[#FCA5A5] bg-[#FEF2F2] px-2 py-0.5 text-xs font-medium text-[#991B1B]">
                              <AlertCircle className="h-3 w-3 shrink-0" />
                              差異あり
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#ECFDF5] px-2 py-0.5 text-xs font-medium text-[#166534]">
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                              一致
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-[#CBD5E1] bg-[#F8FAFC] text-sm font-semibold">
                    <td className="px-4 py-3 text-[#1E293B]">小計（税抜）</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#475569]">
                      {formatYen(totals.quoteSubtotal)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#1E293B]">
                      {formatYen(totals.invoiceSubtotal)}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono tabular-nums ${
                        totals.diffExcl !== 0 ? 'text-[#991B1B]' : 'text-[#166534]'
                      }`}
                    >
                      {formatSignedYen(totals.diffExcl)}
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-[#64748B] whitespace-nowrap">
                      {totals.diffExcl === 0 ? '金額OK' : '差額確認'}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Action Panel */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 space-y-4">
            {/* Case 3 Candidate Suggestion when not yet linked */}
            {sample.kind === 'unlinked' && sample.candidateProject && !isLinked && (
              <div className="rounded-md border border-[#FCD34D] bg-[#FFFBEB] p-4 space-y-3">
                <div className="text-xs font-semibold text-[#92400E]">
                  自動抽出された候補案件
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[#1E293B]">
                      候補：<span className="font-mono">{sample.candidateProject.projectNo}</span>{' '}
                      {sample.candidateProject.customerName} {sample.candidateProject.projectName}
                    </div>
                    <p className="text-xs text-[#92400E]">
                      判定根拠：{sample.candidateProject.matchReason}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLinkProject}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1B5E3A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Link2 className="h-4 w-4" />
                    この案件に紐付ける
                  </button>
                </div>
              </div>
            )}

            {/* Case 1 or Resolved Case 3 Approval Action */}
            {effectiveOk && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-[#475569]">
                  {isApproved ? (
                    <span className="inline-flex items-center gap-2 font-semibold text-[#166534]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      経理承認済・支払予定（{sample.dueDate}）へ登録しました（{approvedIds[sample.id]}）
                    </span>
                  ) : (
                    <span>
                      内容に問題なければ、経理承認して支払予定一覧（期限：{sample.dueDate}）へ登録できます。
                    </span>
                  )}
                </div>

                {isApproved ? (
                  <span className="inline-flex items-center gap-1.5 rounded border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-2 text-sm font-semibold text-[#166534] whitespace-nowrap shrink-0">
                    <FileCheck2 className="h-4 w-4" />
                    承認済
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B5E3A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileCheck2 className="h-4 w-4" />
                    経理承認して支払予定へ登録
                  </button>
                )}
              </div>
            )}

            {/* Case 2 Discrepancy Inquiry Action */}
            {sample.kind === 'discrepancy' && (
              <div className="space-y-3">
                {inquirySent ? (
                  <div className="rounded-md border border-[#BBF7D0] bg-[#ECFDF5] p-4 space-y-1.5 text-sm text-[#166534]">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>担当者（森本 誠一）へ確認依頼を送信しました（{inquirySent.time}）</span>
                    </div>
                    <p className="text-xs text-[#166534]/90 leading-relaxed">
                      送信メモ：{inquirySent.memo}
                    </p>
                  </div>
                ) : (
                  <>
                    <label
                      htmlFor="discrepancy-memo"
                      className="block text-xs font-semibold text-[#475569]"
                    >
                      担当者への確認メモ（発注担当：森本 誠一）
                    </label>
                    <textarea
                      id="discrepancy-memo"
                      rows={3}
                      value={memoDraft}
                      onChange={(e) => setMemoDraft(e.target.value)}
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
                    />
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs text-[#64748B]">
                        ※ 差額が解消されるまで支払承認を保留にします。
                      </span>
                      <button
                        type="button"
                        onClick={handleSendInquiry}
                        disabled={!memoDraft.trim()}
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B5E3A] disabled:bg-[#94A3B8] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                        差異の理由メモを入力して担当者へ確認依頼（擬似）
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
