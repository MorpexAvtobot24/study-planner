import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export function AppLayout() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <header className="navbar navbar-expand navbar-dark bg-primary shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/tasks">
            Study Planner
          </Link>
          <nav className="navbar-nav me-auto gap-2">
            <NavLink className="nav-link" to="/tasks">
              Tasks
            </NavLink>
            <NavLink className="nav-link" to="/profile">
              Profile
            </NavLink>
          </nav>
          <div className="d-flex align-items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <span className="text-white-50 small d-none d-sm-inline">
                  Вітаємо, <strong className="text-white">{user.username}</strong>
                </span>
                <button className="btn btn-outline-light btn-sm" onClick={handleLogout} type="button">
                  Logout
                </button>
              </>
            ) : (
              <Link className="btn btn-light btn-sm fw-semibold" to="/login">
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>
    </div>
  )
}