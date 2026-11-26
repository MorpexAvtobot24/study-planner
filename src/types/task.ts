export interface ApiTodo {
  id: number
  todo: string
  completed: boolean
  userId: number
}

export interface TodosResponse {
  todos: ApiTodo[]
  total: number
  skip: number
  limit: number
}

export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string
  completed: boolean
  priority: TaskPriority
  category: string
  // Client-owned metadata: DummyJSON API не повертає ці поля, ними володіє клієнт
  createdBy: string
  createdAt: string
}

export interface AuthUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
}