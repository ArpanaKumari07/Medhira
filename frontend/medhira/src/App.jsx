import { lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

import PublicRoute from "./components/auth/PublicRoute";
import Spinner from "./components/common/Spinner";

// Each page is its own download, so the first visit stays light.
const LandingPage = lazy(() => import("./pages/LandingPage"));
const RegisterPage = lazy(() => import("./pages/Auth/RegisterPage"));
const LoginPage = lazy(() => import("./pages/Auth/LoginPage"));
const DashboardPage = lazy(() => import("./pages/Dashboard/DashboardPage"));
const DocumentListPage = lazy(() => import("./pages/Documents/DocumentListPage"));
const DocumentDetailPage = lazy(() => import("./pages/Documents/DocumentDetailPage"));
const FlashcardsListPage = lazy(() => import("./pages/FlashCards/FlashcardsListPage"));
const FlashcardPage = lazy(() => import("./pages/FlashCards/FlashcardPage"));
const QuizTakePage = lazy(() => import("./pages/Quizzes/QuizTakePage"));
const QuizResultPage = lazy(() => import("./pages/Quizzes/QuizResultPage"));
const QuizzesListPage = lazy(() => import("./pages/Quizzes/QuizzesListPage"));
const ProfilePage = lazy(() => import("./pages/Profile/ProfilePage"));
const CommunityPage = lazy(() => import("./pages/Community/CommunityPage"));
const SharePostPage = lazy(() => import("./pages/Community/SharePostPage"));
const StudyPlannerPage = lazy(() => import("./pages/StudyPlanner/StudyPlannerPage"));
const PlannerDetailPage = lazy(() => import("./pages/StudyPlanner/PlannerDetailPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const CheatSheetsPage = lazy(() => import("./pages/CheatSheets/CheatSheetsPage"));
const CheatSheetDetailPage = lazy(() => import("./pages/CheatSheets/CheatSheetDetailPage"));

const App = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          backgroundColor: "rgb(var(--neutral-950))",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "3px solid rgb(var(--primary) / 0.15)",
            borderTopColor: "rgb(var(--primary))",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p style={{ color: "rgb(var(--neutral-500))", fontSize: "0.8125rem", margin: 0, letterSpacing: "0.02em" }}>
          Loading Medhira…
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <Router>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Spinner /></div>}>
      <Routes>
        {/* ROOT - Landing Page (redirects to /dashboard if logged in) */}
        <Route element={<PublicRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* PUBLIC SHARED POST */}
        <Route path="/community/post/:shareId" element={<SharePostPage />} />

        {/* PROTECTED ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/documents" element={<DocumentListPage />} />
          <Route path="/documents/:id" element={<DocumentDetailPage />} />
          <Route path="/flashcards" element={<FlashcardsListPage />} />
          <Route path="/documents/:id/flashcards" element={<FlashcardPage />} />
          <Route path="/quizzes" element={<QuizzesListPage />} />
          <Route path="/quizzes/:quizId" element={<QuizTakePage />} />
          <Route path="/quizzes/:quizId/results" element={<QuizResultPage />} />
          <Route path="/study-planner" element={<StudyPlannerPage />} />
          <Route path="/study-planner/:id" element={<PlannerDetailPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/cheatsheets" element={<CheatSheetsPage />} />
          <Route path="/cheatsheets/:id" element={<CheatSheetDetailPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
    </Router>
  );
};

export default App;

