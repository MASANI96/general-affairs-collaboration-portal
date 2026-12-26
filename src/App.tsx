import { useState } from 'react';
import {
  Leaf,
  Building2,
  FileSearch,
  ArrowLeftRight,
  Menu,
  X,
  Info,
} from 'lucide-react';
import { INITIAL_DEPARTMENT_PROJECTS } from './data/mockData';
import { DepartmentProject, NavPageId, ProjectStatus } from './types';
import { DepartmentSyncView } from './components/DepartmentSyncView';
import { InvoiceMatchingView } from './components/InvoiceMatchingView';
import { DataTransformView } from './components/DataTransformView';

interface NavItem {
  id: NavPageId;
  label: string;
  subLabel: string;
  icon: typeof Building2;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'department-sync',
    label: '部門連携・請求/会計連携',
    subLabel: '受注データ → 請求・会計',
    icon: Building2,
  },
  {
    id: 'invoice-matching',
    label: '仕入先請求書の自動照合',
    subLabel: '請求書読み取り・見積突合',
    icon: FileSearch,
  },
  {
    id: 'data-transform',
    label: 'システム間データ加工',
    subLabel: 'CSV自動整形・API同期',
    icon: ArrowLeftRight,
  },
];

export default function App() {
  const [activePage, setActivePage] = useState<NavPageId>('department-sync');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projects, setProjects] = useState<DepartmentProject[]>(
    INITIAL_DEPARTMENT_PROJECTS
  );

  const handleSelectPage = (id: NavPageId) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUpdateProjectStatuses = (ids: string[], status: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((proj) => (ids.includes(proj.id) ? { ...proj, status } : proj))
    );
  };

  const handleResetProjects = () => {
    setProjects(INITIAL_DEPARTMENT_PROJECTS);
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#1E293B]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-white">
            <Leaf className="h-4 w-4" />
          </div>
          <span className="truncate text-[15px] font-bold text-[#1E293B] whitespace-nowrap">
            総務管理部 業務連携ポータル
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'メニューを閉じる' : 'メニューを開く'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[256px] flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="サイドナビゲーション"
      >
        {/* Brand Logo Area */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold leading-tight text-[#1E293B] truncate">
                総務管理部
              </div>
              <div className="mt-0.5 text-xs text-[#64748B] truncate">
                業務連携ポータル
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="メニューを閉じる"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Menu (3 Items) */}
        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                className={`flex w-full items-start gap-3 rounded-md px-3 py-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E8F5EE] text-[#14532D]'
                    : 'text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    active ? 'text-[#14532D]' : 'text-[#64748B]'
                  }`}
                />
                <div className="min-w-0">
                  <div
                    className={`text-[13px] font-semibold leading-snug ${
                      active ? 'text-[#14532D]' : 'text-[#1E293B]'
                    }`}
                  >
                    {item.label}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] leading-snug ${
                      active ? 'text-[#166534]/80' : 'text-[#64748B]'
                    }`}
                  >
                    {item.subLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom Subtle Branding */}
        <div className="border-t border-[#E2E8F0] px-5 py-4 text-xs text-[#64748B]">
          株式会社グリーンテック（デモ環境）
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-[256px]">
        {/* Common Demo Mode Notice Banner */}
        <div className="border-b border-[#C6E6D3] bg-[#E8F5EE] px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1200px] items-start gap-2 text-xs leading-relaxed text-[#14532D] sm:items-center">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" />
            <span>
              デモモード（クライアントサイド擬似動作） ・ 外部API・DB接続なしのサンプルデータで、本番運用時の画面イメージをご確認いただけます。
            </span>
          </div>
        </div>

        {/* Viewport Container */}
        <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activePage === 'department-sync' && (
            <DepartmentSyncView
              projects={projects}
              onUpdateStatuses={handleUpdateProjectStatuses}
              onResetProjects={handleResetProjects}
            />
          )}
          {activePage === 'invoice-matching' && <InvoiceMatchingView />}
          {activePage === 'data-transform' && <DataTransformView />}
        </main>
      </div>
    </div>
  );
}
