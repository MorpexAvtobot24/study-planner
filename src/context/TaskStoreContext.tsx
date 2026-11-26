import { createContext, useContext, useState, type ReactNode } from 'react'
import { taskRepository } from '../repositories/taskRepository'
import type { Task } from '../types/task'
import { useAuth } from './AuthContext'

interface TaskStoreContextValue {
  createdTasks: Task[]
  localUpdates: Record<number, Task>
  deletedIds: number[]
  createTask: (data: Omit<Task, 'id' | 'completed' | 'createdBy' | 'createdAt'>) => Promise<Task>
  updateTask: (id: number, changes: Partial<Omit<Task, 'id'>>) => Promise<Task>
  deleteTask: (id: number) => Promise<void>
}

const TaskStoreContext = createContext<TaskStoreContextValue | null>(null)

export function TaskStoreProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const [createdTasks, setCreatedTasks] = useState<Task[]>([])
  const [localUpdates, setLocalUpdates] = useState<Record<number, Task>>({})
  const [deletedIds, setDeletedIds] = useState<number[]>([])

  async function createTask(data: Omit<Task, 'id' | 'completed' | 'createdBy' | 'createdAt'>) {
    if (!isAuthenticated || !user) {
      throw new Error('Потрібна авторизація для створення завдання.')
    }
    const created = await taskRepository.create({
      ...data,
      completed: false,
      createdBy: user.username,
      createdAt: new Date().toISOString(),
    })
    setCreatedTasks((prev) => [created, ...prev])
    return created
  }

  async function updateTask(id: number, changes: Partial<Omit<Task, 'id'>>) {
    if (!isAuthenticated) {
      throw new Error('Потрібна авторизація для редагування завдання.')
    }
    const existing = createdTasks.find((t) => t.id === id) ?? localUpdates[id]
    const updated =
      id >= 255 && existing
        ? { ...existing, ...changes }
        : await taskRepository.update(id, changes)

    setCreatedTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updated } : t)))
    setLocalUpdates((prev) => ({ ...prev, [id]: { ...(existing ?? updated), ...updated } }))
    return updated
  }

  async function deleteTask(id: number) {
    if (!isAuthenticated) {
      throw new Error('Потрібна авторизація для видалення завдання.')
    }
    if (id < 255) {
      await taskRepository.delete(id)
      setDeletedIds((prev) => [...prev, id])
    }
    setCreatedTasks((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <TaskStoreContext.Provider
      value={{ createdTasks, localUpdates, deletedIds, createTask, updateTask, deleteTask }}
    >
      {children}
    </TaskStoreContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTaskStore() {
  const ctx = useContext(TaskStoreContext)
  if (!ctx) throw new Error('useTaskStore має використовуватися всередині TaskStoreProvider')
  return ctx
}