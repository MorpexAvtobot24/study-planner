import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { TaskStoreProvider } from './context/TaskStoreContext'
import { AppLayout } from './layouts/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { TaskDetailsPage } from './pages/TaskDetailsPage'
import { TasksPage } from './pages/TasksPage'

function App() {
  return (
    <AuthProvider>
      <TaskStoreProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route element={<Navigate replace to="/tasks" />} path="/" />
              <Route element={<TasksPage />} path="/tasks" />
              <Route element={<TaskDetailsPage />} path="/tasks/:taskId" />
              <Route element={<LoginPage />} path="/login" />
              <Route
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
                path="/profile"
              />
              <Route element={<NotFoundPage />} path="*" />
            </Route>
          </Routes>
        </BrowserRouter>
      </TaskStoreProvider>
    </AuthProvider>
  )
}

export default App