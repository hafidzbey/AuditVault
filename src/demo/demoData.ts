import type {
  AiMessage,
  DashboardSummary,
  DocumentItem,
  ProjectItem,
  PublicUser,
} from '../types/docuzilla.ts';

/**
 * Frontend-only visitor demo. These credentials are invented for the demo
 * login shown in the UI; they are not a real backend account and grant no
 * server access. Sample values below are illustrative demo data, not live
 * audit records.
 */
export const DEMO_EMAIL = 'demo@auditvault.local';
export const DEMO_PASSWORD = 'demo1234';

export const DEMO_USER: PublicUser = {
  id: 0,
  name: 'Demo Visitor',
  email: DEMO_EMAIL,
  role: 'auditor',
  department: 'Demo',
  title: 'Demo Viewer',
  managerId: null,
  canApprove: false,
  avatarInitials: 'DV',
  createdAt: new Date().toISOString(),
};

export function isDemoCredentials(email: string, password: string): boolean {
  return email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
}

export interface DemoData {
  summary: DashboardSummary;
  documents: DocumentItem[];
  projects: ProjectItem[];
  users: PublicUser[];
  aiMessages: AiMessage[];
}

function card(
  headlineValue: string,
  bars: number[],
  subMetrics: DashboardSummary['analytics'][string]['subMetrics'] = [],
): DashboardSummary['analytics'][string] {
  return {
    headlineValue,
    deltaDirection: 'up',
    series: {
      minLabel: `${Math.min(...bars)}%`,
      maxLabel: `${Math.max(...bars)}%`,
      bars,
    },
    subMetrics,
  };
}

export function getDemoData(): DemoData {
  const now = new Date().toISOString();
  const users: PublicUser[] = [
    DEMO_USER,
    {
      id: 9001,
      name: 'Demo Approver',
      email: 'approver@auditvault.local',
      role: 'manager',
      department: 'Financial Controls',
      title: 'Audit Manager (Demo)',
      managerId: null,
      canApprove: true,
      avatarInitials: 'DA',
      createdAt: now,
    },
  ];

  const projects: ProjectItem[] = [
    {
      id: 1,
      name: 'Demo: FY Audit Data Room',
      code: 'DEMO-FY',
      department: 'Financial Controls',
      status: 'active',
      ownerId: 9001,
      ownerName: 'Demo Approver',
      docCount: 128,
      storageUsedBytes: 734003200,
      createdAt: now,
    },
    {
      id: 2,
      name: 'Demo: Vendor Reconciliation',
      code: 'DEMO-VR',
      department: 'Procurement',
      status: 'active',
      ownerId: 9001,
      ownerName: 'Demo Approver',
      docCount: 64,
      storageUsedBytes: 268435456,
      createdAt: now,
    },
    {
      id: 3,
      name: 'Demo: Tax Evidence Pack',
      code: 'DEMO-TAX',
      department: 'Tax',
      status: 'active',
      ownerId: null,
      ownerName: null,
      docCount: 42,
      storageUsedBytes: 134217728,
      createdAt: now,
    },
  ];

  const doc = (
    id: number,
    project: ProjectItem,
    title: string,
    approvalStatus: string,
    category: string,
  ): DocumentItem => ({
    id,
    projectId: project.id,
    projectName: project.name,
    projectCode: project.code,
    title,
    fileName: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`,
    mimeType: 'application/pdf',
    sizeBytes: 1048576 * id,
    rustfsBucket: 'demo',
    rustfsKey: `demo/${id}.pdf`,
    sha256: 'demo-sample-not-a-real-hash',
    category,
    uploadedById: 0,
    uploadedByName: 'Demo Visitor',
    uploadedByEmail: DEMO_EMAIL,
    assignedApproverId: 9001,
    assignedApproverName: 'Demo Approver',
    assignedApproverRole: 'manager',
    approvalStatus,
    approvalNote: null,
    approvedById: approvalStatus === 'approved' ? 9001 : null,
    approvedByName: approvalStatus === 'approved' ? 'Demo Approver' : null,
    approvedAt: approvalStatus === 'approved' ? now : null,
    discrepancyRate: '0.4%',
    aiSummary: 'Demo sample document — illustrative summary only.',
    createdAt: now,
    updatedAt: now,
  });

  return {
    summary: {
      kpis: {
        activeProjects: 12,
        activeProjectsDelta: '8%',
        totalUsers: 48,
        totalUsersDelta: '5%',
        totalDocuments: 1284,
        totalDocumentsDelta: '14%',
        dataRoomSizeGb: 2.4,
        dataRoomSizeBytes: 2576980377,
        dataRoomSizeFormatted: '2.4 GB',
        dataRoomSizeDelta: '9%',
        pendingReviews: 7,
      },
      analytics: {
        document_uploads: card('86,40%', [22, 35, 41, 38, 52, 64, 71, 68, 79, 86]),
        data_processed: card('92,10%', [30, 44, 49, 57, 61, 70, 76, 82, 88, 92]),
        discrepancies: card('1,20%', [18, 22, 19, 26, 21, 17, 15, 14, 12, 11], [
          { value: '3', label: 'Demo flags to review', badge: 'warn' },
        ]),
        month_closures: card('94,50%', [40, 48, 55, 60, 66, 72, 78, 84, 90, 95]),
        usage_rate: card('78,30%', [35, 42, 47, 53, 58, 63, 69, 72, 75, 78]),
      },
      storageBackend: '',
      storageBucket: 'demo',
    },
    documents: [
      doc(1, projects[0], 'Demo Q1 Trial Balance', 'pending', 'Financials'),
      doc(2, projects[0], 'Demo Bank Reconciliation', 'approved', 'Reconciliation'),
      doc(3, projects[1], 'Demo Vendor Statement', 'pending', 'Procurement'),
      doc(4, projects[2], 'Demo Tax Filing Evidence', 'approved', 'Tax'),
    ],
    projects,
    users,
    aiMessages: [
      {
        id: 1,
        userId: null,
        documentId: null,
        role: 'assistant',
        mode: 'Summary',
        content:
          'Demo mode: this is sample data. Sign in with the demo account to explore the workspace; AI answers need a connected backend.',
        attachmentName: null,
        createdAt: now,
      },
    ],
  };
}
