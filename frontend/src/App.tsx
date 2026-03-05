import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './shared/components/ProtectedRoute';
import { Layout } from './shared/components/Layout';
import SignupPage from './features/auth/pages/SignupPage';
import LoginPage from './features/auth/pages/LoginPage';
import DepartmentsPage from './features/departments/pages/DepartmentsPage';
import MembersPage from './features/members/pages/MembersPage';
import ProjectsPage from './features/projects/pages/ProjectsPage';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import SprintBoardPage from './features/sprints/pages/SprintBoardPage';
import SprintListPage from './features/sprints/pages/SprintListPage';
import ProjectDetailPage from './features/projects/pages/ProjectDetailPage';
import InsightsPage from './features/insights/pages/InsightsPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute children={<Layout />} />}>
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/projects/:projectId/sprints" element={<SprintListPage />} />
            <Route path="/projects/:projectId/sprints/:sprintId" element={<SprintBoardPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/insights" element={<InsightsPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
