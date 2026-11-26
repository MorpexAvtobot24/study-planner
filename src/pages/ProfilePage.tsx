import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h1 className="h5 mb-0">Профіль користувача</h1>
            <span className="badge bg-success">
              {isAuthenticated ? 'Авторизований' : 'Не авторизований'}
            </span>
          </div>
          <div className="card-body">
            {user && (
              <dl className="row mb-4">
                <dt className="col-sm-4">Username</dt>
                <dd className="col-sm-8">{user.username}</dd>

                <dt className="col-sm-4">Email</dt>
                <dd className="col-sm-8">{user.email}</dd>

                <dt className="col-sm-4">Ім’я</dt>
                <dd className="col-sm-8">{user.firstName} {user.lastName}</dd>
              </dl>
            )}
            <button className="btn btn-danger" onClick={handleLogout} type="button">
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}