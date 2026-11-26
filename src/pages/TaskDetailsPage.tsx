import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { useAuth } from '../context/AuthContext'
import { useTaskStore } from '../context/TaskStoreContext'
import { taskRepository } from '../repositories/taskRepository'
import type { TaskFormData } from '../schemas/taskSchema'
import type { Task, TaskPriority } from '../types/task'

const priorityLabels: Record<TaskPriority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
}

export function TaskDetailsPage() {
  const { taskId } = useParams()
  const numericId = Number(taskId)
  const isValidId = Number.isFinite(numericId) && numericId > 0
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { createdTasks, localUpdates, updateTask, deleteTask } = useTaskStore()

  const localCreated = isValidId ? createdTasks.find((t) => t.id === numericId) : undefined

  const [fetchedTask, setFetchedTask] = useState<Task | null>(null)
  const [loadedId, setLoadedId] = useState<number | null>(null)
  const [fetchError, setFetchError] = useState<{ id: number; message: string } | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!isValidId || localCreated) return

    const controller = new AbortController()

    taskRepository
      .getById(numericId, controller.signal)
      .then((fetched) => {
        setFetchedTask(fetched)
        setFetchError(null)
        setLoadedId(numericId)
      })
      .catch((err: unknown) => {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setFetchError({
            id: numericId,
            message: err instanceof Error ? err.message : 'Не вдалося завантажити завдання.',
          })
          setLoadedId(numericId)
        }
      })

    return () => controller.abort()
  }, [isValidId, localCreated, numericId])

  const loading = isValidId && !localCreated && loadedId !== numericId
  const error = !isValidId
    ? 'Некоректний ідентифікатор завдання.'
    : fetchError?.id === numericId
      ? fetchError.message
      : ''

  const baseTask = localCreated ?? (fetchedTask?.id === numericId ? fetchedTask : null)
  const task = baseTask ? { ...baseTask, ...(localUpdates[numericId] ?? {}) } : null

  function requireAuthOrRedirect(): boolean {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/tasks/${numericId}` } })
      return false
    }
    return true
  }

  function handleEditClick() {
    if (!requireAuthOrRedirect()) return
    setEditOpen(true)
  }

  function handleDeleteClick() {
    if (!requireAuthOrRedirect()) return
    setConfirmDelete(true)
  }

  async function handleEditSubmit(data: TaskFormData) {
    if (!task) return
    const updated = await updateTask(task.id, data)
    setFetchedTask({ ...task, ...updated })
    setSuccessMsg('Завдання успішно оновлено!')
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  async function handleConfirmDelete() {
    if (!task || !requireAuthOrRedirect()) return
    try {
      setDeleting(true)
      await deleteTask(task.id)
      navigate('/tasks')
    } catch (err) {
      setFetchError({
        id: numericId,
        message: err instanceof Error ? err.message : 'Не вдалося видалити завдання.',
      })
      setConfirmDelete(false)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="mb-3">
        <Link className="btn btn-outline-secondary btn-sm" to="/tasks">
          ← Назад до списку
        </Link>
      </div>

      {successMsg && (
        <div className="alert alert-success py-2" role="status">
          {successMsg}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2 text-secondary">Завантаження деталей...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : task ? (
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h1 className="h4 mb-0">Завдання #{task.id}</h1>
            <div className="d-flex gap-2">
              <button className="btn btn-outline-primary btn-sm" onClick={handleEditClick} type="button">
                Редагувати
              </button>
              {confirmDelete ? (
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-danger">Видалити?</span>
                  <button
                    className="btn btn-danger btn-sm"
                    disabled={deleting}
                    onClick={() => void handleConfirmDelete()}
                    type="button"
                  >
                    {deleting ? '...' : 'Так'}
                  </button>
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                    type="button"
                  >
                    Ні
                  </button>
                </div>
              ) : (
                <button className="btn btn-outline-danger btn-sm" onClick={handleDeleteClick} type="button">
                  Видалити
                </button>
              )}
            </div>
          </div>

          <div className="card-body">
            <dl className="row mb-0">
              <dt className="col-sm-3">Назва</dt>
              <dd className="col-sm-9 fw-semibold">{task.title}</dd>

              <dt className="col-sm-3">Опис</dt>
              <dd className="col-sm-9">{task.description || 'Опис відсутній'}</dd>

              <dt className="col-sm-3">Категорія</dt>
              <dd className="col-sm-9">{task.category}</dd>

              <dt className="col-sm-3">Пріоритет</dt>
              <dd className="col-sm-9">{priorityLabels[task.priority]}</dd>

              <dt className="col-sm-3">Стан</dt>
              <dd className="col-sm-9">
                <span className={`badge ${task.completed ? 'bg-success' : 'bg-warning text-dark'}`}>
                  {task.completed ? 'Виконано' : 'Не виконано'}
                </span>
              </dd>

              <dt className="col-sm-3">Створив (client meta)</dt>
              <dd className="col-sm-9">{task.createdBy}</dd>

              <dt className="col-sm-3">Дата створення (client meta)</dt>
              <dd className="col-sm-9">{new Date(task.createdAt).toLocaleString('uk-UA')}</dd>
            </dl>
          </div>
        </div>
      ) : null}

      {task && (
        <TaskFormDialog
          mode="edit"
          onClose={() => setEditOpen(false)}
          onSubmit={handleEditSubmit}
          open={editOpen}
          task={task}
        />
      )}
    </div>
  )
}