import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { useAuth } from '../context/AuthContext'
import { useTaskStore } from '../context/TaskStoreContext'
import { taskRepository } from '../repositories/taskRepository'
import type { TaskFormData } from '../schemas/taskSchema'
import type { Task, TaskPriority } from '../types/task'

const PAGE_SIZE = 10
const priorityLabels: Record<TaskPriority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function TasksPage() {
  const { isAuthenticated } = useAuth()
  const { createdTasks, localUpdates, deletedIds, createTask, updateTask } = useTaskStore()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const statusFilter = searchParams.get('status') ?? 'all'
  const priorityFilter = searchParams.get('priority') ?? 'all'
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)

  const [tasks, setTasks] = useState<Task[]>([])
  const [total, setTotal] = useState(0)
  const [loadedPage, setLoadedPage] = useState<number | null>(null)
  const [errorState, setErrorState] = useState<{ page: number; message: string } | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    taskRepository
      .getAll(PAGE_SIZE, (page - 1) * PAGE_SIZE, controller.signal)
      .then((res) => {
        setTasks(res.todos)
        setTotal(res.total)
        setErrorState(null)
        setLoadedPage(page)
      })
      .catch((err: unknown) => {
        if (!isAbortError(err)) {
          setErrorState({
            page,
            message: err instanceof Error ? err.message : 'Помилка завантаження',
          })
          setLoadedPage(page)
        }
      })

    return () => controller.abort()
  }, [page])

  const loading = loadedPage !== page
  const error = errorState?.page === page ? errorState.message : ''

  function updateQuery(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams)
    Object.entries(next).forEach(([key, value]) => {
      if (!value || value === 'all' || (key === 'page' && value === '1')) {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    })
    setSearchParams(params)
  }

  const visibleTasks = useMemo(() => {
    const merged =
      page === 1
        ? [...createdTasks, ...tasks.slice(0, Math.max(0, PAGE_SIZE - createdTasks.length))]
        : tasks

    return merged
      .filter((t) => !deletedIds.includes(t.id))
      .map((t) => localUpdates[t.id] ?? t)
      .filter((t) => {
        if (statusFilter === 'completed' && !t.completed) return false
        if (statusFilter === 'active' && t.completed) return false
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
        return true
      })
  }, [page, createdTasks, tasks, deletedIds, localUpdates, statusFilter, priorityFilter])

  const pageCount = Math.max(1, Math.ceil((total + createdTasks.length - deletedIds.length) / PAGE_SIZE))

  function handleOpenCreate() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/tasks' } })
      return
    }
    setDialogOpen(true)
  }

  async function handleCreateSubmit(data: TaskFormData) {
    await createTask(data)
    updateQuery({ page: '1' })
    setSuccessMsg('Завдання успішно створено!')
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  async function handleToggle(task: Task) {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/tasks' } })
      return
    }
    try {
      await updateTask(task.id, { completed: !task.completed })
    } catch (err) {
      setErrorState({
        page,
        message: err instanceof Error ? err.message : 'Помилка оновлення',
      })
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Мої завдання</h1>
          <p className="text-secondary small mb-0">
            Фільтри синхронізуються з URL-адресою сторінки.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreate} type="button">
          + Створити завдання
        </button>
      </div>

      {successMsg && (
        <div className="alert alert-success py-2" role="status">
          {successMsg}
        </div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body py-3">
          <div className="row g-3 align-items-end">
            <div className="col-sm-5 col-md-4">
              <label className="form-label small text-secondary mb-1" htmlFor="filter-status">
                Статус
              </label>
              <select
                className="form-select form-select-sm"
                id="filter-status"
                onChange={(e) => updateQuery({ status: e.target.value })}
                value={statusFilter}
              >
                <option value="all">Усі</option>
                <option value="active">Не виконані</option>
                <option value="completed">Виконані</option>
              </select>
            </div>
            <div className="col-sm-5 col-md-4">
              <label className="form-label small text-secondary mb-1" htmlFor="filter-priority">
                Пріоритет
              </label>
              <select
                className="form-select form-select-sm"
                id="filter-priority"
                onChange={(e) => updateQuery({ priority: e.target.value })}
                value={priorityFilter}
              >
                <option value="all">Усі пріоритети</option>
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>
            </div>
            <div className="col-sm-2 col-md-4 text-sm-end">
              {(statusFilter !== 'all' || priorityFilter !== 'all') && (
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => updateQuery({ status: 'all', priority: 'all' })}
                  type="button"
                >
                  Скинути фільтри
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2 text-secondary">Завантаження завдань...</p>
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="alert alert-light border text-center py-4">
          Завдань за обраними параметрами не знайдено.
        </div>
      ) : (
        <div className="list-group shadow-sm">
          {visibleTasks.map((task) => (
            <div
              className="list-group-item d-flex align-items-center justify-content-between gap-3 p-3"
              key={task.id}
            >
              <div className="d-flex align-items-center gap-3 min-w-0">
                <input
                  aria-label={`Позначити "${task.title}"`}
                  checked={task.completed}
                  className="form-check-input mt-0"
                  onChange={() => void handleToggle(task)}
                  type="checkbox"
                />
                <div className="min-w-0">
                  <Link
                    className={`fw-semibold text-decoration-none d-block text-truncate ${
                      task.completed ? 'text-secondary text-decoration-line-through' : 'text-dark'
                    }`}
                    to={`/tasks/${task.id}`}
                  >
                    {task.title}
                  </Link>
                  <div className="small text-secondary">
                    {task.category} · {priorityLabels[task.priority]}
                  </div>
                </div>
              </div>
              <Link className="btn btn-outline-primary btn-sm text-nowrap" to={`/tasks/${task.id}`}>
                Деталі
              </Link>
            </div>
          ))}
        </div>
      )}

      {!loading && total > 0 && (
        <nav className="d-flex align-items-center justify-content-center gap-3 mt-4">
          <button
            className="btn btn-outline-primary btn-sm"
            disabled={page <= 1}
            onClick={() => updateQuery({ page: String(page - 1) })}
            type="button"
          >
            Попередня
          </button>
          <span className="small text-secondary">
            Сторінка {page} з {pageCount}
          </span>
          <button
            className="btn btn-outline-primary btn-sm"
            disabled={page >= pageCount}
            onClick={() => updateQuery({ page: String(page + 1) })}
            type="button"
          >
            Наступна
          </button>
        </nav>
      )}

      <TaskFormDialog
        mode="create"
        onClose={() => setDialogOpen(false)}
        onSubmit={handleCreateSubmit}
        open={dialogOpen}
      />
    </div>
  )
}