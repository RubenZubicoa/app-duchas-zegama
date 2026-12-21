import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '../../i18n'
import { useAppServices } from '../../composition/useAppServices'

type AuthMode = 'login' | 'register'

type FieldProps = {
  id: string
  label: string
  type: 'text' | 'email' | 'password'
  autoComplete: string
  value?: string
  minLength?: number
  disabled?: boolean
  onChange?: (value: string) => void
}

const MODES = ['login', 'register'] as const

function Field({ id, label, type, autoComplete, value, minLength, disabled, onChange }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        required={value !== undefined}
        minLength={minLength}
        disabled={disabled}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="mt-1.5 w-full min-h-12 rounded-xl border border-ink/15 bg-paper px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:opacity-60"
      />
    </div>
  )
}

function LoginForm({ active, onEnter }: { active: boolean; onEnter: () => void }) {
  const { t } = useTranslation()
  const { login } = useAppServices()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      await login({ email, password, remember })
      onEnter()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : i18n.t('errors.login'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className={`col-start-1 row-start-1 flex h-full flex-col gap-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
      inert={!active}
      onSubmit={handleSubmit}
    >
      <Field
        id="entrar-correo"
        label={t('auth.email')}
        type="email"
        autoComplete="email"
        value={email}
        disabled={pending}
        onChange={setEmail}
      />
      <Field
        id="entrar-clave"
        label={t('auth.password')}
        type="password"
        autoComplete="current-password"
        value={password}
        disabled={pending}
        onChange={setPassword}
      />
      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={remember}
          disabled={pending}
          onChange={(event) => setRemember(event.target.checked)}
          className="size-4 accent-pine"
        />
        {t('auth.remember')}
      </label>
      {error ? (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending ? t('auth.entering') : t('auth.login')}
      </button>
    </form>
  )
}

function RegisterForm({ active, onEnter }: { active: boolean; onEnter: () => void }) {
  const { t } = useTranslation()
  const { register } = useAppServices()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      await register({ name, email, password })
      onEnter()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : i18n.t('errors.register'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className={`col-start-1 row-start-1 flex h-full flex-col gap-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        active ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
      }`}
      inert={!active}
      onSubmit={handleSubmit}
    >
      <Field
        id="registro-nombre"
        label={t('auth.name')}
        type="text"
        autoComplete="name"
        value={name}
        disabled={pending}
        onChange={setName}
      />
      <Field
        id="registro-correo"
        label={t('auth.email')}
        type="email"
        autoComplete="email"
        value={email}
        disabled={pending}
        onChange={setEmail}
      />
      <Field
        id="registro-clave"
        label={t('auth.password')}
        type="password"
        autoComplete="new-password"
        value={password}
        minLength={6}
        disabled={pending}
        onChange={setPassword}
      />
      {error ? (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending ? t('auth.creating') : t('auth.create')}
      </button>
    </form>
  )
}

type AuthSectionProps = {
  onEnter: () => void
}

export function AuthSection({ onEnter }: AuthSectionProps) {
  const { t } = useTranslation()
  const [mode, setMode] = useState<AuthMode>('login')

  return (
    <section
      id="acceso"
      aria-labelledby="auth-title"
      className="ticket-edge w-full bg-foam px-5 py-6 text-ink shadow-[6px_6px_0_0_#c9baa4] sm:px-6 sm:py-7"
    >
      <h2 id="auth-title" className="font-serif text-3xl tracking-tight">
        {t('auth.title')}
      </h2>
      <div>
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-paper p-1" role="tablist" aria-label={t('auth.tabs')}>
            {MODES.map((item) => {
              const selected = mode === item
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  id={`tab-${item}`}
                  aria-selected={selected}
                  aria-controls={`panel-${item}`}
                  onClick={() => setMode(item)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-full px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
                    selected ? 'bg-pine text-foam' : 'text-ink/70'
                  }`}
                >
                  {t(`auth.${item}`)}
                </button>
              )
            })}
          </div>
          <div
            role="tabpanel"
            id={`panel-${mode}`}
            aria-labelledby={`tab-${mode}`}
            className="mt-6 grid"
          >
            <LoginForm active={mode === 'login'} onEnter={onEnter} />
            <RegisterForm active={mode === 'register'} onEnter={onEnter} />
          </div>
      </div>
    </section>
  )
}
