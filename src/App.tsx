import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './components/common/AppLayout';
import { LoginView } from './components/auth/LoginView';
import { UserHome } from './components/user/UserHome';
import { UserProfile } from './components/user/UserProfile';
import { AssessmentEngine } from './components/assessment/AssessmentEngine';
import { InvitePeersModal } from './components/assessment/InvitePeersModal';
import { CompletionView } from './components/assessment/CompletionView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AssessmentsAndReports } from './components/admin/AssessmentsAndReports';
import { UserManagement } from './components/admin/UserManagement';
import { WeightingsConfig } from './components/admin/WeightingsConfig';

const AppContent: React.FC = () => {
  const { currentUser, assignments, assessments, completeAssessment } = useApp();

  // Navigation tab state
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);
  const [activeReportAssessmentId, setActiveReportAssessmentId] = useState<string | null>(null);
  const [peerModalAssessmentId, setPeerModalAssessmentId] = useState<string | null>(null);

  // Sync default tab when user switches between personas and roles
  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.systemRole === 'ADMIN') {
      if (!currentTab.startsWith('admin-')) {
        setCurrentTab('admin-dashboard');
      }
    } else {
      if (
        currentTab.startsWith('admin-') ||
        currentTab === 'report' ||
        currentTab === 'user-report' ||
        currentTab === 'assessments' ||
        currentTab === 'taking-assessment' ||
        currentTab === 'completion'
      ) {
        setCurrentTab('home');
      }
    }
  }, [currentUser?.id, currentUser?.systemRole]);

  // If unauthenticated, show clean B2B sign in card with "You've been signed out."
  if (!currentUser) {
    return <LoginView onLoginSuccess={() => setCurrentTab('home')} showSignedOutNotice={true} />;
  }

  // Helper to open assessment taking engine
  const handleStartAssessment = (assignmentId: string) => {
    setActiveAssignmentId(assignmentId);
    setCurrentTab('taking-assessment');
  };

  // Helper to complete assessment and navigate to completion screen
  const handleCompleteAssessment = (assignmentId: string) => {
    completeAssessment(assignmentId);
    setActiveAssignmentId(assignmentId);
    setCurrentTab('completion');
  };

  // Helper to view report (Exclusively accessible to Administrators)
  const handleViewReport = (assessmentId: string) => {
    if (currentUser?.systemRole !== 'ADMIN') return;
    setActiveReportAssessmentId(assessmentId);
    setCurrentTab('admin-assessments');
  };

  // Participant self-assignment helper
  const selfAssignment = assignments.find(
    a => a.respondentUserId === currentUser.id && a.respondentType === 'SELF'
  );

  const handleStartSelfAssessment = () => {
    if (selfAssignment) {
      handleStartAssessment(selfAssignment.assignmentId);
    } else {
      setCurrentTab('home');
    }
  };

  const handleOpenPeerAssessors = () => {
    if (selfAssignment) {
      setPeerModalAssessmentId(selfAssignment.assessmentId);
    } else {
      setCurrentTab('home');
    }
  };

  // Taking Assessment View is full screen without sidebar
  if (currentTab === 'taking-assessment' && activeAssignmentId) {
    return (
      <>
        <AssessmentEngine
          assignmentId={activeAssignmentId}
          onBack={() => setCurrentTab(currentUser.systemRole === 'ADMIN' ? 'admin-assessments' : 'home')}
          onComplete={handleCompleteAssessment}
          onOpenPeerInviteModal={asmId => setPeerModalAssessmentId(asmId)}
        />
        {peerModalAssessmentId && (
          <InvitePeersModal
            assessmentId={peerModalAssessmentId}
            isOpen={!!peerModalAssessmentId}
            onClose={() => setPeerModalAssessmentId(null)}
          />
        )}
      </>
    );
  }

  // Completion View
  if (currentTab === 'completion' && activeAssignmentId) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] p-4 sm:p-6 md:p-10 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <CompletionView
            assignmentId={activeAssignmentId}
            onViewReport={asmId => handleViewReport(asmId)}
            onManagePeers={asmId => setPeerModalAssessmentId(asmId)}
            onReturnHome={() => setCurrentTab('home')}
          />
        </div>
      </div>
    );
  }

  return (
    <AppLayout
      currentTab={currentTab}
      onTabChange={tab => {
        setCurrentTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onStartSelfAssessment={handleStartSelfAssessment}
      onOpenPeerAssessors={handleOpenPeerAssessors}
      onStartAssessment={handleStartAssessment}
    >
      {/* Participant Tabs */}
      {currentTab === 'home' && (
        <UserHome
          onStartAssessment={handleStartAssessment}
          onOpenPeerModal={asmId => setPeerModalAssessmentId(asmId)}
          onViewReport={handleViewReport}
        />
      )}

      {currentTab === 'profile' && <UserProfile />}

      {/* Admin Tabs */}
      {currentTab === 'admin-dashboard' && (
        <AdminDashboard onNavigate={tab => setCurrentTab(tab)} />
      )}

      {/* Unified Admin Assessments & Reports Hub */}
      {(currentTab === 'admin-assessments' || currentTab === 'admin-reports' || (currentTab === 'report' && currentUser.systemRole === 'ADMIN')) && (
        <AssessmentsAndReports
          initialTab={currentTab === 'admin-reports' ? 'reports' : 'assessments'}
          selectedAssessmentId={activeReportAssessmentId}
          onSelectAssessment={asmId => setActiveReportAssessmentId(asmId)}
          onLaunchAssessment={handleStartAssessment}
        />
      )}

      {currentTab === 'admin-users' && <UserManagement />}

      {currentTab === 'admin-questions' && (
        <WeightingsConfig initialTab="questions" />
      )}

      {(currentTab === 'admin-weights' || currentTab === 'admin-weightings-weights') && (
        <WeightingsConfig initialTab="weights" />
      )}

      {currentTab === 'admin-weightings' && <WeightingsConfig />}

      {/* Peer Invitation & Roster Modal */}
      {peerModalAssessmentId && (
        <InvitePeersModal
          assessmentId={peerModalAssessmentId}
          isOpen={!!peerModalAssessmentId}
          onClose={() => setPeerModalAssessmentId(null)}
        />
      )}
    </AppLayout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
