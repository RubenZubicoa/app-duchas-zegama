import { useState, type FormEvent } from 'react'
import { loginAccount, registerAccount, saveSession } from '../../api/auth'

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

const MODES = [
  { id: 'login', label: 'Entrar' },
  { id: 'register', label: 'Registrarse' },
] as const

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

function LoginForm({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      const session = await loginAccount({ email, password })
      saveSession(session)
      onEnter()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo iniciar sesión.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
      <Field
        id="entrar-correo"
        label="Correo"
        type="email"
        autoComplete="email"
        value={email}
        disabled={pending}
        onChange={setEmail}
      />
      <Field
        id="entrar-clave"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        value={password}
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
        className="mt-2 inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending ? 'Entrando' : 'Entrar'}
      </button>
    </form>
  )
}

function RegisterForm({ onEnter }: { onEnter: () => void }) {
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
      const session = await registerAccount({ name, email, password })
      saveSession(session)
      onEnter()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo crear la cuenta.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
      <Field
        id="registro-nombre"
        label="Nombre"
        type="text"
        autoComplete="name"
        value={name}
        disabled={pending}
        onChange={setName}
      />
      <Field
        id="registro-correo"
        label="Correo"
        type="email"
        autoComplete="email"
        value={email}
        disabled={pending}
        onChange={setEmail}
      />
      <Field
        id="registro-clave"
        label="Contraseña"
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
        className="mt-2 inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending ? 'Creando cuenta' : 'Crear cuenta'}
      </button>
    </form>
  )
}

type AuthSectionProps = {
  onEnter: () => void
}

export function AuthSection({ onEnter }: AuthSectionProps) {
  const [mode, setMode] = useState<AuthMode>('login')

  return (
    <section
      id="acceso"
      aria-labelledby="auth-title"
      className="ticket-edge w-full bg-foam px-5 py-6 text-ink shadow-[6px_6px_0_0_#c9baa4] sm:px-6 sm:py-7"
    >
      <h2 id="auth-title" className="font-serif text-3xl tracking-tight">
        Acceso
      </h2>
      <div>
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-paper p-1" role="tablist" aria-label="Entrar o registrarse">
            {MODES.map((item) => {
              const selected = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setMode(item.id)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-full px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
                    selected ? 'bg-pine text-foam' : 'text-ink/70'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
          <div
            role="tabpanel"
            id={`panel-${mode}`}
            aria-labelledby={`tab-${mode}`}
          >
            {mode === 'login' ? <LoginForm onEnter={onEnter} /> : <RegisterForm onEnter={onEnter} />}
          </div>
      </div>
    </section>
  )
}
