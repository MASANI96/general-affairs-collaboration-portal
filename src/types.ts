export type NavPageId = 'department-sync' | 'invoice-matching' | 'data-transform';

export type ProjectStatus =
  | '完了報告済・請求待ち'
  | '納品完了・請求待ち'
  | '連携済'
  | 'API連携済';

export interface InvoiceLineItem {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
}

export interface DepartmentProject {
  id: string;
  projectNo: string;
  department: '造園（グリーンテック）' | 'レンタル事業部';
  departmentCode: string;
  customerName: string;
  customerAddress: string;
  projectName: string;
  completionDate: string;
  invoiceDate: string;
  dueDate: string;
  invoiceNo: string;
  amountExclTax: number;
  status: ProjectStatus;
  salesRep: string;
  lineItems: InvoiceLineItem[];
  creditAccount: string;
  subAccount: string;
  note: string;
}

export type AccountingFormat = 'yayoi' | 'freee';

export interface JournalRow {
  date: string;
  debitAccount: string;
  debitSubAccount: string;
  creditAccount: string;
  creditSubAccount: string;
  taxCategory: string;
  department: string;
  amountInclTax: number;
  description: string;
}

export type MatchingSampleKind = 'match' | 'discrepancy' | 'unlinked';

export interface VendorInvoiceLine {
  id: string;
  itemName: string;
  spec: string;
  quoteQty: number;
  unit: string;
  quoteUnitPrice: number;
  quoteAmount: number;
  invoiceQty: number;
  invoiceUnitPrice: number;
  invoiceAmount: number;
}

export interface VendorInvoiceSample {
  id: string;
  kind: MatchingSampleKind;
  shortLabel: string;
  tabTitle: string;
  tabSummary: string;
  vendorName: string;
  vendorAddress: string;
  vendorRegistrationNo: string;
  invoiceNo: string;
  issueDate: string;
  dueDate: string;
  deliveryDate: string;
  siteArea: string;
  projectNoOnInvoice: string | null;
  quoteNo: string;
  summaryNote: string;
  items: VendorInvoiceLine[];
  candidateProject?: {
    projectNo: string;
    customerName: string;
    projectName: string;
    matchReason: string;
  };
}

export type TransformPresetId = 'attendance' | 'sales' | 'worker';

export interface TransformCell {
  value: string;
  highlighted?: boolean;
  align?: 'left' | 'right' | 'center';
  mono?: boolean;
}

export interface TransformColumn {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  removed?: boolean;
}

export interface TransformPreset {
  id: TransformPresetId;
  shortTitle: string;
  menuLabel: string;
  menuSub: string;
  sourceSystem: string;
  targetSystem: string;
  description: string;
  apiRuleLabel: string;
  apiEndpoint: string;
  apiRecordCount: number;
  rawColumns: TransformColumn[];
  rawRows: Record<string, string>[];
  transformedColumns: TransformColumn[];
  transformedRows: Record<string, TransformCell>[];
  appliedRules: string[];
  apiSampleLog: string[];
}
