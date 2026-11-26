import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string().trim().min(2, 'Назва має містити щонайменше 2 символи').max(120, 'Максимум 120 символів'),
  description: z.string().max(500, 'Максимум 500 символів'),
  category: z.string().trim().min(1, 'Вкажіть категорію'),
  priority: z.enum(['low', 'medium', 'high']),
})

export type TaskFormData = z.infer<typeof taskSchema>