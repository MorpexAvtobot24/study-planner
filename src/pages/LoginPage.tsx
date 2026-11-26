import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { authSchema, type LoginFormData } from '../schemas/authSchema'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')

  const from = (location.state as { from?: string } | null)?.from ?? '/tasks'

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: { username: '', password: '' },
  })

  async function onSubmit(data: LoginFormData) {
    try {
      setServerError('')
      await login(data.username, data.password)
      navigate(from, { replace: true })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Помилка входу.')
    }
  }

  function fillDemoCredentials() {
    setValue('username', 'emilys', { shouldValidate: true })
    setValue('password', 'emilyspass', { shouldValidate: true })
  }

  return (
    <div className="row justify-content-center py-4">
      <div className="col-12 col-sm-8 col-md-6 col-lg-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <h1 className="h4 fw-bold mb-3">Вхід у Study Planner</h1>
            <p className="text-secondary small">
              Авторизуйтеся, щоб створювати, редагувати та видаляти завдання.
            </p>

            {serverError && (
              <div className="alert alert-danger py-2" role="alert">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="login-username">Username</label>
                <input
                  className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                  id="login-username"
                  {...register('username')}
                />
                {errors.username && <div className="invalid-feedback">{errors.username.message}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="login-password">Password</label>
                <input
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  id="login-password"
                  type="password"
                  {...register('password')}
                />
                {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
              </div>

              <button className="btn btn-primary w-100 mb-3" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Виконується вхід...' : 'Увійти'}
              </button>
            </form>

            <div className="border-top pt-3 d-flex justify-content-between align-items-center">
              <span className="small text-secondary">Тестові дані: emilys / emilyspass</span>
              <button className="btn btn-outline-secondary btn-sm" onClick={fillDemoCredentials} type="button">
                Заповнити
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}