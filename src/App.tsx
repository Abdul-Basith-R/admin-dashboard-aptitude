import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginForm } from './components/auth/LoginForm';
import { Overview } from './components/dashboard/Overview';
import { TopicReport } from './components/topic/TopicReport';
import { useAuth } from './hooks/useAuth';

type ViewState = 'overview' | 'topic';

interface AppState {
  view: ViewState;
  selectedTopicSlug?: string;
  selectedYear?: number;
  selectedCollege?: string;
}

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return <>{children}</>;
};

// Main App Content Component
const AppContent: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    view: 'overview'
  });

  const handleTopicClick = (topicSlug: string) => {
    setAppState(prev => ({
      ...prev,
      view: 'topic',
      selectedTopicSlug: topicSlug
    }));
  };

  const handleBackToDashboard = () => {
    setAppState(prev => ({
      ...prev,
      view: 'overview',
      selectedTopicSlug: undefined
    }));
  };

  if (appState.view === 'topic' && appState.selectedTopicSlug) {
    return (
      <TopicReport
        topicSlug={appState.selectedTopicSlug}
        year={appState.selectedYear}
        college={appState.selectedCollege}
        onBack={handleBackToDashboard}
      />
    );
  }

  return <Overview onTopicClick={handleTopicClick} />;
};

function App() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppContent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={<LoginForm />}
        />
        {/* Redirect any unknown routes to root */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;