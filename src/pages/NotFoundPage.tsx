import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <h1 className="display-4 fw-bold text-secondary">404</h1>
      <p className="lead mb-4">Сторінку не знайдено.</p>
      <Link className="btn btn-primary" to="/tasks">
        Повернутися до завдань
      </Link>
    </div>
  )
}