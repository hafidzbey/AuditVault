import { useCallback, useEffect, useRef, useState } from 'react';
import { HeroBanner } from './components/HeroBanner.tsx';
import { AnalyticsSection } from './components/AnalyticsSection.tsx';
import { AiAssistantCard } from './components/AiAssistantCard.tsx';
import { WorkspaceModal } from './components/WorkspaceModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { docuzillaApi } from './lib/api.ts';
import { domainConfig } from './config/domainConfig.ts';
import { DEMO_USER, getDemoData } from './demo/demoData.ts';
import type {
  AiMessage,
  DashboardSummary,
  DocumentItem,
  ProjectItem,
  PublicUser,
  WorkspaceTab,
} from './types/docuzilla.ts';

const EMPTY_SUMMARY: DashboardSummary = {
  kpis: {
    activeProjects: 0,
    activeProjectsDelta: '0%',
    totalUsers: 0,
    totalUsersDelta: '0%',
    totalDocuments: 0,
    totalDocumentsDelta: '0%',
    dataRoomSizeGb: 0,
    dataRoomSizeBytes: 0,
    dataRoomSizeFormatted: '0 B',
    dataRoomSizeDelta: '0%',
    pendingReviews: 0,
  },
  analytics: {},
  storageBackend: '',
  storageBucket: '',
};

export default function App() {
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);

  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [hasAdminAccount, setHasAdminAccount] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const isDemoModeRef = useRef(false);

  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('documents');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedDocForAi, setSelectedDocForAi] = useState<DocumentItem | null>(null);

  // Frontend-only demo sample data, used when the API is unreachable or a
  // visitor uses the demo account. Never replaces a real authenticated user.
  const applyDemoData = useCallback(() => {
    const demo = getDemoData();
    setSummary(demo.summary);
    setDocuments(demo.documents);
    setProjects(demo.projects);
    setUsers(demo.users);
    setAiMessages(demo.aiMessages);
    isDemoModeRef.current = true;
    setIsDemoMode(true);
  }, []);

  const handleDemoLogin = useCallback(() => {
    docuzillaApi.logout();
    applyDemoData();
    setCurrentUser(DEMO_USER);
    setAuthModalOpen(false);
  }, [applyDemoData]);

  const refreshAll = useCallback(async () => {
    if (isDemoModeRef.current) {
      applyDemoData();
      return;
    }
    try {
      const [sumRes, docsRes, projRes, usersRes, aiRes, authRes] = await Promise.all([
        docuzillaApi.getDashboardSummary(),
        docuzillaApi.listDocuments(),
        docuzillaApi.listProjects(),
        docuzillaApi.listUsers(),
        docuzillaApi.listAiMessages(),
        docuzillaApi.getAuthStatus(),
      ]);

      setSummary(sumRes);
      setDocuments(Array.isArray(docsRes?.documents) ? docsRes.documents.filter(Boolean) : []);
      setProjects(Array.isArray(projRes?.projects) ? projRes.projects.filter(Boolean) : []);
      setUsers(Array.isArray(usersRes?.users) ? usersRes.users.filter(Boolean) : []);
      const safeMessages = Array.isArray(aiRes?.messages)
        ? aiRes.messages.filter((m): m is AiMessage => Boolean(m && typeof m === 'object' && typeof m.role === 'string'))
        : [];
      setAiMessages(safeMessages);
      setHasAdminAccount(Boolean(authRes?.hasAdminAccount));
      setCurrentUser(authRes?.currentUser ?? null);
    } catch (err) {
      // API unreachable (e.g. static Vercel deploy): show labeled sample
      // KPIs/data instead of empty zeros. Visitors can then use the demo
      // account from Sign In; real auth is unchanged when the API works.
      console.error('[DocuZilla] API unreachable, showing demo sample data:', err);
      applyDemoData();
    }
  }, [applyDemoData]);

  useEffect(() => {
    refreshAll().catch((err) => {
      console.error('[DocuZilla] Initial load error:', err);
    });
  }, [refreshAll]);

  const handleOpenWorkspace = (tab: WorkspaceTab) => {
    setWorkspaceTab(tab);
    setWorkspaceOpen(true);
  };

  const handleLogout = () => {
    docuzillaApi.logout();
    setCurrentUser(null);
    // Keep labeled sample data visible after demo logout; a real user
    // logging out on a working backend refreshes to the live view.
    if (!isDemoModeRef.current) {
      refreshAll().catch(() => {});
    }
  };

  const handleSelectDocumentFromSearch = (doc: DocumentItem) => {
    setWorkspaceTab(doc.approvalStatus === 'pending' ? 'approvals' : 'documents');
    setWorkspaceOpen(true);
  };

  const pendingDocs = documents.filter((d) => d.approvalStatus === 'pending');

  return (
    <div className="min-h-screen m3-app-bg p-2.5 sm:p-4 lg:p-5">
      <main className="max-w-[1440px] mx-auto space-y-4">
        {isDemoMode && (
          <div
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-[12.5px] font-medium text-amber-900"
          >
            Demo mode — sample data, backend not connected.
            {currentUser?.email === DEMO_USER.email
              ? ' Signed in as demo@auditvault.local.'
              : ' Use the demo account demo@auditvault.local / demo1234 from Sign In.'}
          </div>
        )}
        <HeroBanner
          appName={domainConfig.appName}
          summary={summary}
          currentUser={currentUser}
          pendingDocs={pendingDocs}
          onOpenWorkspace={handleOpenWorkspace}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
          onSelectDocument={handleSelectDocumentFromSearch}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <AnalyticsSection
              analytics={summary.analytics}
              onOpenWorkspace={handleOpenWorkspace}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col">
            <AiAssistantCard
              messages={aiMessages}
              onMessagesUpdate={setAiMessages}
              selectedDocForAi={selectedDocForAi}
              onClearSelectedDoc={() => setSelectedDocForAi(null)}
              onExpandAi={() => handleOpenWorkspace('documents')}
            />
          </div>
        </div>
      </main>

      <WorkspaceModal
        open={workspaceOpen}
        activeTab={workspaceTab}
        onChangeTab={setWorkspaceTab}
        onClose={() => setWorkspaceOpen(false)}
        currentUser={currentUser}
        onRequireAuth={() => setAuthModalOpen(true)}
        summary={summary}
        documents={documents}
        projects={projects}
        users={users}
        onRefreshAll={refreshAll}
        onAskAiAboutDoc={(doc) => setSelectedDocForAi(doc)}
      />

      <AuthModal
        open={authModalOpen}
        hasAdminAccount={hasAdminAccount}
        users={users}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(user) => {
          isDemoModeRef.current = false;
          setIsDemoMode(false);
          setCurrentUser(user);
          setHasAdminAccount(true);
          refreshAll().catch(() => {});
        }}
        onDemoLogin={handleDemoLogin}
      />
    </div>
  );
}
