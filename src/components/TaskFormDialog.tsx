import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { taskSchema, type TaskFormData } from '../schemas/taskSchema'
import type { Task } from '../types/task'

export type TaskFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  task?: Task
  onClose: () => void
  onSubmit: (data: TaskFormData) => Promise<void>
}

export function TaskFormDialog({ open, mode, task, onClose, onSubmit }: TaskFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Навчання',
      priority: 'medium' as const,
    },
  })

  useEffect(() => {
    if (!open) return
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      category: task?.category ?? 'Навчання',
      priority: task?.priority ?? 'medium',
    })
    const timer = setTimeout(() => setFocus('title'), 0)
    return () => clearTimeout(timer)
  }, [open, task, reset, setFocus])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, isSubmitting, onClose])

  if (!open) return null

  const titleText = mode === 'create' ? 'Нове завдання' : 'Редагувати завдання'

  async function handleFormSubmit(data: TaskFormData) {
    await onSubmit(data)
    onClose()
  }

  return (
    <div className="details-backdrop" onClick={() => !isSubmitting && onClose()}>
      <section
        aria-labelledby="task-dialog-title"
        aria-modal="true"
        className="card shadow-lg details-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h2 className="h5 mb-0" id="task-dialog-title">{titleText}</h2>
          <button
            aria-label="Закрити"
            className="btn-close"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          />
        </div>
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label" htmlFor="dialog-title">Назва *</label>
              <input
                className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                id="dialog-title"
                {...register('title')}
              />
              {errors.title && <div className="invalid-feedback">{errors.title.message}</div>}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="dialog-category">Категорія *</label>
                <input
                  className={`form-control ${errors.category ? 'is-invalid' : ''}`}
                  id="dialog-category"
                  {...register('category')}
                />
                {errors.category && <div className="invalid-feedback">{errors.category.message}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="dialog-priority">Пріоритет</label>
                <select className="form-select" id="dialog-priority" {...register('priority')}>
                  <option value="low">Низький</option>
                  <option value="medium">Середній</option>
                  <option value="high">Високий</option>
                </select>
              </div>
            </div>

            <div className="mb-0">
              <label className="form-label" htmlFor="dialog-description">Опис</label>
              <textarea
                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                id="dialog-description"
                rows={3}
                {...register('description')}
              />
              {errors.description && <div className="invalid-feedback">{errors.description.message}</div>}
            </div>
          </div>

          <div className="card-footer bg-white d-flex justify-content-end gap-2">
            <button
              className="btn btn-outline-secondary"
              disabled={isSubmitting}
              onClick={onClose}
              type="button"
            >
              Скасувати
            </button>
            <button className="btn btn-primary" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Збереження...' : mode === 'create' ? 'Створити' : 'Зберегти'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}