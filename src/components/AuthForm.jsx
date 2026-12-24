import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Radio,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useDemo } from '../data/demoState'

export default function AuthForm({ signup = false }) {
  const { saveProfile, loginUser, signupUser, notify } = useDemo()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [role, setRole] = useState('fan')
  const [remember, setRemember] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = (data.get('email') || '').trim()
    const password = data.get('password') || ''
    const name = signup ? (data.get('name') || '').trim() : email.split('@')[0]

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (name.length < 2) {
      setError('Please enter a name with at least 2 characters.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (signup) {
      const confirm = data.get('confirm') || ''
      if (password !== confirm) {
        setError('Passwords do not match. Please check and try again.')
        return
      }
    }

    setSubmitting(true)
    setError('')
    try {
      const user = signup
        ? await signupUser(name, email, password)
        : await loginUser(email, password)
      navigate(user?.role === 'admin' ? '/admin' : '/profile')
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleGoogleDemo() {
    saveProfile({
      name: 'Cricket Fan',
      email: 'fan.demo@krikbuzz.live',
      favorite: 'IND',
      role: 'fan',
      remember: true,
    })
    notify('Signed in with Google (demo mode)')
    navigate('/profile')
  }

  return (
    <section className="relative isolate flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden bg-ink px-4 py-10 sm:px-6 lg:px-8">
      {/* Full-height professional cricket stadium background */}
      <img
        src={signup ? '/cricket/stadium.webp' : '/cricket-hero.png'}
        alt="Floodlit cricket stadium"
        onError={e => {
          e.currentTarget.src = '/cricket/stadium.webp'
        }}
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      {/* Dark transparent overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#071929]/90 via-[#102a43]/78 to-[#176b45]/60" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/20 bg-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:grid-cols-[1.05fr_1fr]"
      >
        {/* Left side: Cricket batsman action photograph (desktop) */}
        <div className="relative hidden flex-col justify-between overflow-hidden lg:flex">
          <img
            src={signup ? '/cricket/batting-close.webp' : '/cricket/action-main.webp'}
            alt="Cricket batsman in action"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071929]/95 via-[#071929]/45 to-[#071929]/30" />

          <div className="relative z-10 p-8">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="grid size-10 place-items-center rounded-xl bg-coral text-white shadow-lg">
                <Radio size={20} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Krikbuzz <span className="text-mustard">Live</span>
              </span>
            </Link>
          </div>

          <div className="relative z-10 p-8 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mustard/40 bg-mustard/15 px-3 py-1 text-xs font-extrabold tracking-wider text-mustard uppercase backdrop-blur-md">
              <CheckCircle2 size={13} /> Match Centre with AI
            </span>
            <h2 className="mt-4 text-4xl leading-[1.05] font-extrabold tracking-tight">
              Every Ball <br />
              <span className="text-mustard">Has a Story.</span>
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-cream/90">
              Live ball-by-ball commentary, over predictions, fan stand chat, and AI-powered match insights in one stadium-grade experience.
            </p>
            <div className="mt-6 flex items-center gap-5 border-t border-white/15 pt-5 text-xs font-bold text-white/80">
              <div>
                <p className="text-lg font-extrabold text-white">24/7</p>
                <p>Live Scores</p>
              </div>
              <div className="h-7 w-px bg-white/20" />
              <div>
                <p className="text-lg font-extrabold text-mustard">AI</p>
                <p>Match Analyst</p>
              </div>
              <div className="h-7 w-px bg-white/20" />
              <div>
                <p className="text-lg font-extrabold text-white">100+</p>
                <p>Fan Points / Over</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Glassmorphism Auth Form */}
        <div className="bg-[#0b1f33]/55 p-6 text-white sm:p-9 lg:p-10">
          {/* Mobile brand header */}
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2 text-white">
              <span className="grid size-9 place-items-center rounded-xl bg-coral text-white shadow">
                <Radio size={18} />
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                Krikbuzz <span className="text-mustard">Live</span>
              </span>
            </Link>
            <span className="text-xs font-bold text-mustard">Every Ball Has a Story.</span>
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              {signup ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="mt-1.5 text-sm text-cream/80">
              {signup
                ? 'Join the stands for live scores, predictions, and AI insights.'
                : 'Sign in to track your predictions, rank, and live match alerts.'}
            </p>
          </div>

          <form className="space-y-4" onSubmit={submit} onInput={() => setError('')} noValidate>
            {signup && (
              <label className="grid gap-1.5 text-sm font-bold text-cream">
                Full name
                <div className="relative">
                  <UserRound size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-white/55" />
                  <input
                    name="name"
                    type="text"
                    required
                    maxLength={40}
                    placeholder="e.g. Virat Sharma"
                    className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pr-4 pl-10 text-sm font-semibold text-white placeholder-white/45 backdrop-blur-md transition focus:border-mustard focus:bg-white/15 focus:outline-none"
                  />
                </div>
              </label>
            )}

            <label className="grid gap-1.5 text-sm font-bold text-cream">
              Email address
              <div className="relative">
                <Mail size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-white/55" />
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={80}
                  placeholder="fan@krikbuzz.live"
                  className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pr-4 pl-10 text-sm font-semibold text-white placeholder-white/45 backdrop-blur-md transition focus:border-mustard focus:bg-white/15 focus:outline-none"
                />
              </div>
            </label>

            <label className="grid gap-1.5 text-sm font-bold text-cream">
              Password
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-white/55" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  maxLength={64}
                  placeholder="••••••••"
                  className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pr-11 pl-10 text-sm font-semibold text-white placeholder-white/45 backdrop-blur-md transition focus:border-mustard focus:bg-white/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {signup && (
              <>
                <label className="grid gap-1.5 text-sm font-bold text-cream">
                  Confirm password
                  <div className="relative">
                    <Lock size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-white/55" />
                    <input
                      name="confirm"
                      type={showConfirm ? 'text' : 'password'}
                      required
                      minLength={6}
                      maxLength={64}
                      placeholder="Re-enter password"
                      className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pr-11 pl-10 text-sm font-semibold text-white placeholder-white/45 backdrop-blur-md transition focus:border-mustard focus:bg-white/15 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(v => !v)}
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                      {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </label>

                <div className="grid gap-1.5">
                  <span className="text-sm font-bold text-cream">Account role</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRole('fan')}
                      className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-bold transition ${
                        role === 'fan'
                          ? 'border-mustard bg-mustard/20 text-mustard shadow-sm'
                          : 'border-white/20 bg-white/5 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      <UserRound size={16} /> Fan
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('admin')}
                      className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-bold transition ${
                        role === 'admin'
                          ? 'border-forest bg-forest/35 text-[#8ef0bc] shadow-sm'
                          : 'border-white/20 bg-white/5 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      <ShieldCheck size={16} /> Admin
                    </button>
                  </div>
                </div>

                {role === 'admin' && (
                  <label className="grid gap-1.5 text-sm font-bold text-cream">
                    Admin access code <span className="text-xs font-medium text-white/60">(demo: KRIKADMIN)</span>
                    <input
                      name="adminCode"
                      type="text"
                      placeholder="Enter KRIKADMIN"
                      className="h-11 w-full rounded-xl border border-[#8ef0bc]/35 bg-forest/20 px-3.5 text-sm font-semibold text-white placeholder-white/45 backdrop-blur-md transition focus:border-[#8ef0bc] focus:outline-none"
                    />
                  </label>
                )}
              </>
            )}

            {!signup && (
              <div className="flex items-center justify-between text-xs font-semibold text-cream/85">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={e => setRemember(e.target.checked)}
                    className="size-4 rounded border-white/30 bg-white/10 accent-coral"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => notify('Password reset link sent (demo mode)')}
                  className="font-bold text-mustard hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-coral/50 bg-coral/20 px-3.5 py-2.5 text-xs font-bold text-[#ffd2ce]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-coral text-sm font-extrabold text-white shadow-lg shadow-coral/30 transition duration-200 hover:-translate-y-0.5 hover:bg-[#f05549] hover:shadow-xl hover:shadow-coral/40 active:translate-y-0 disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : signup ? 'Create Account' : 'Login to Krikbuzz'}
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3 text-xs font-semibold text-white/55">
            <span className="h-px flex-1 bg-white/20" />
            OR
            <span className="h-px flex-1 bg-white/20" />
          </div>

          {/* Google login visual option */}
          <button
            type="button"
            onClick={handleGoogleDemo}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-white/10 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-.9 2.3-2 3l3.2 2.5c1.9-1.7 3-4.3 3-7.4 0-.7-.1-1.4-.2-2H12z" />
              <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.8 8.1 22 12 22z" />
              <path fill="#4A90E2" d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.3-2.6z" />
              <path fill="#FBBC05" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 3.1 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.3 2.6C7.1 7.8 9.4 6 12 6z" />
            </svg>
            Continue with Google
          </button>

          <p className="mt-5 text-center text-sm text-cream/85">
            {signup ? 'Already have an account? ' : 'New to Krikbuzz? '}
            <Link
              to={signup ? '/login' : '/signup'}
              className="font-extrabold text-mustard hover:underline"
            >
              {signup ? 'Log in' : 'Create Account'}
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  )
}
