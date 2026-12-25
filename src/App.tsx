/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/PwaControls';
import { ThemeWallpaper } from './components/ThemeWallpaper';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, isBootstrappedAdminEmail, useAuth } from './context/AuthContext';
import { MandatoryClassGate } from './components/MandatoryClassGate';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { AboutDeveloperPage } from './pages/AboutDeveloperPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import { DashboardPage } from './pages/student/DashboardPage';
import {
  BoardQuestionsPage,
  ChaptersPage,
  SubjectsPage,
} from './pages/student/CurriculumPages';
import { McqPracticePage } from './pages/student/McqPracticePage';
import { CqPracticePage } from './pages/student/CqPracticePage';
import { SscEnglishPage } from './pages/student/SscEnglishPage';
import { AdmissionPrepPage } from './pages/student/AdmissionPrepPage';
import { ExamsPage, ResultsPage } from './pages/student/ExamSystemPages';
import {
  BookmarksPage,
  NotificationsPage,
  ProfilePage,
  ProgressPage,
  SettingsPage,
} from './pages/student/AccountAndProgressPages';
import { AiAssistantPage } from './pages/student/AiAssistantPage';
import { CustomExamPage } from './pages/student/CustomExamPage';
import { LeaderboardPage } from './pages/student/LeaderboardPage';
import { RapidPracticePage } from './pages/student/RapidPracticePage';
import { BattleRoyalePage } from './pages/student/BattleRoyalePage';
import { FlashcardsPage } from './pages/student/FlashcardsPage';
import { DoubtsPage } from './pages/student/DoubtsPage';
import { VideosPage } from './pages/student/VideosPage';
import { LibraryPage } from './pages/student/LibraryPage';
import { NctbBooksPage } from './pages/student/NctbBooksPage';
import { CommunityPage } from './pages/student/CommunityPage';
import { TasksAndBadgesPage } from './pages/student/TasksAndBadgesPage';
import { ToolkitPage } from './pages/student/ToolkitPage';
import { StudyPlannerPage } from './pages/student/StudyPlannerPage';
import { TeacherPortalPage } from './pages/student/TeacherPortalPage';
import { ParentPortalPage } from './pages/student/ParentPortalPage';
import { SupportHelpdeskPage } from './pages/student/SupportHelpdeskPage';
import { CertificatesPage } from './pages/student/CertificatesPage';
import { AdminPanel } from './pages/admin/AdminPanel';

function RequireStudentAuth({ children }: { children: React.ReactElement }) {
  const { firebaseUser, profile, adminRole, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
        <div className="w-8 h-8 rounded-full border-2 border-[#1B3B31] dark:border-[#D8B878] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!firebaseUser) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (profile?.status === 'disabled') {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center bg-transparent px-4 text-[#1B2420] dark:text-[#F2EFE9]">
        <div className="max-w-md rounded-2xl border border-red-600/25 bg-[#FFFFFF]/95 dark:bg-[#131F1B]/95 backdrop-blur-xs p-6 text-center space-y-3 shadow-lg">
          <h1 className="font-display text-lg font-bold">অ্যাকাউন্ট সাময়িকভাবে নিষ্ক্রিয় / Account Disabled</h1>
          <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75">
            আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক সাময়িকভাবে নিষ্ক্রিয় করা হয়েছে। সহায়তার জন্য সাপোর্টে যোগাযোগ করুন।
          </p>
        </div>
      </div>
    );
  }

  if (
    profile &&
    profile.classLocked === false &&
    !isBootstrappedAdminEmail(firebaseUser.email) &&
    !adminRole
  ) {
    return <MandatoryClassGate />;
  }

  return children;
}

export default function App() {
  const isAdminSubdomain =
    typeof window !== 'undefined' && window.location.hostname.startsWith('admin.');

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <ThemeWallpaper />
              <OfflineIndicator />
              {isAdminSubdomain ? (
                <Routes>
                  <Route path="/login" element={<AuthPage mode="login" />} />
                  <Route path="/" element={<AdminPanel />} />
                  <Route path="/*" element={<AdminPanel />} />
                </Routes>
              ) : (
                <Routes>
                  {/* Public & Auth Routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/about" element={<AboutDeveloperPage />} />
                  <Route path="/developer" element={<AboutDeveloperPage />} />
                  <Route path="/login" element={<AuthPage mode="login" />} />
                  <Route path="/register" element={<AuthPage mode="register" />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/verify" element={<VerifyCertificatePage />} />
                  <Route path="/verify/:certId" element={<VerifyCertificatePage />} />

                  {/* Authenticated Student Workspace Routes */}
                  <Route path="/dashboard" element={<RequireStudentAuth><DashboardPage /></RequireStudentAuth>} />
                  <Route path="/rapid-practice" element={<RequireStudentAuth><RapidPracticePage /></RequireStudentAuth>} />
                  <Route path="/battle" element={<RequireStudentAuth><BattleRoyalePage /></RequireStudentAuth>} />
                  <Route path="/custom-exam" element={<RequireStudentAuth><CustomExamPage /></RequireStudentAuth>} />
                  <Route path="/flashcards" element={<RequireStudentAuth><FlashcardsPage /></RequireStudentAuth>} />
                  <Route path="/ai-assistant" element={<RequireStudentAuth><AiAssistantPage /></RequireStudentAuth>} />
                  <Route path="/leaderboard" element={<RequireStudentAuth><LeaderboardPage /></RequireStudentAuth>} />
                  <Route path="/profile" element={<RequireStudentAuth><ProfilePage /></RequireStudentAuth>} />
                  <Route path="/subjects" element={<RequireStudentAuth><SubjectsPage /></RequireStudentAuth>} />
                  <Route path="/subjects/:id" element={<RequireStudentAuth><SubjectsPage /></RequireStudentAuth>} />
                  <Route path="/chapters/:id" element={<RequireStudentAuth><ChaptersPage /></RequireStudentAuth>} />
                  <Route path="/board-questions" element={<RequireStudentAuth><BoardQuestionsPage /></RequireStudentAuth>} />
                  <Route path="/practice" element={<RequireStudentAuth><McqPracticePage /></RequireStudentAuth>} />
                  <Route path="/practice/:id" element={<RequireStudentAuth><McqPracticePage /></RequireStudentAuth>} />
                  <Route path="/cq" element={<RequireStudentAuth><CqPracticePage /></RequireStudentAuth>} />
                  <Route path="/english-ssc" element={<RequireStudentAuth><SscEnglishPage /></RequireStudentAuth>} />
                  <Route path="/english-hsc" element={<RequireStudentAuth><SscEnglishPage targetClassId="hsc-2nd" /></RequireStudentAuth>} />
                  <Route path="/admission" element={<RequireStudentAuth><AdmissionPrepPage /></RequireStudentAuth>} />
                  <Route path="/exams" element={<RequireStudentAuth><ExamsPage /></RequireStudentAuth>} />
                  <Route path="/exams/:id" element={<RequireStudentAuth><ExamsPage /></RequireStudentAuth>} />
                  <Route path="/results" element={<RequireStudentAuth><ResultsPage /></RequireStudentAuth>} />
                  <Route path="/certificates" element={<RequireStudentAuth><CertificatesPage /></RequireStudentAuth>} />
                  <Route path="/progress" element={<RequireStudentAuth><ProgressPage /></RequireStudentAuth>} />
                  <Route path="/bookmarks" element={<RequireStudentAuth><BookmarksPage /></RequireStudentAuth>} />
                  <Route path="/notifications" element={<RequireStudentAuth><NotificationsPage /></RequireStudentAuth>} />
                  <Route path="/doubts" element={<RequireStudentAuth><DoubtsPage /></RequireStudentAuth>} />
                  <Route path="/videos" element={<RequireStudentAuth><VideosPage /></RequireStudentAuth>} />
                  <Route path="/library" element={<RequireStudentAuth><LibraryPage /></RequireStudentAuth>} />
                  <Route path="/nctb-books" element={<RequireStudentAuth><NctbBooksPage /></RequireStudentAuth>} />
                  <Route path="/community" element={<RequireStudentAuth><CommunityPage /></RequireStudentAuth>} />
                  <Route path="/tasks" element={<RequireStudentAuth><TasksAndBadgesPage /></RequireStudentAuth>} />
                  <Route path="/toolkit" element={<RequireStudentAuth><ToolkitPage /></RequireStudentAuth>} />
                  <Route path="/study-planner" element={<RequireStudentAuth><StudyPlannerPage /></RequireStudentAuth>} />
                  <Route path="/teacher" element={<RequireStudentAuth><TeacherPortalPage /></RequireStudentAuth>} />
                  <Route path="/parent" element={<RequireStudentAuth><ParentPortalPage /></RequireStudentAuth>} />
                  <Route path="/support" element={<RequireStudentAuth><SupportHelpdeskPage /></RequireStudentAuth>} />
                  <Route path="/settings" element={<RequireStudentAuth><SettingsPage /></RequireStudentAuth>} />

                  {/* Direct-URL Protected Admin Routes (Unlinked from public UI) */}
                  <Route path="/admin" element={<AdminPanel />} />
                  <Route path="/admin/*" element={<AdminPanel />} />
                  <Route path="/rh-manage" element={<AdminPanel />} />
                  <Route path="/rh-manage/*" element={<AdminPanel />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              )}
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
