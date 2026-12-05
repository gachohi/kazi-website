
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [accountType, setAccountType] = useState('user')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              account_type: accountType
            }
          }
        })

        if (error) throw error

        if (!data.session) {
          setMessage(
            'Registration successful! Please check your email to confirm your account.'
          )
        } else {
          navigate('/dashboard', { replace: true })
        }

      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

        if (error) throw error

        navigate('/dashboard', { replace: true })
      }

    } catch (error) {
      setMessage(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      maxWidth: '420px',
      margin: '60px auto',
      padding: '30px',
      border: '1px solid #ddd',
      borderRadius: '12px'
    }}>
      <h1>Kazi Kwa Vijana</h1>

      <h2>
        {mode === 'signup' ? 'Create an account' : 'Welcome back'}
      </h2>

      <form onSubmit={handleSubmit}>
        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          required
          style={{
            display: 'block',
            width: '100%',
            padding: '10px',
            margin: '8px 0 16px'
          }}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          minLength={8}
          autoComplete={
            mode === 'signup' ? 'new-password' : 'current-password'
          }
          required
          style={{
            display: 'block',
            width: '100%',
            padding: '10px',
            margin: '8px 0 16px'
          }}
        />

        {mode === 'signup' && (
          <>
            <label>Account type</label>
            <select
              value={accountType}
              onChange={e => setAccountType(e.target.value)}
              style={{
                display: 'block',
                width: '100%',
                padding: '10px',
                margin: '8px 0 16px'
              }}
            >
              <option value="user">Normal user</option>
              <option value="escort">Escort / profile owner</option>
            </select>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading
            ? 'Please wait...'
            : mode === 'signup'
              ? 'Register'
              : 'Log in'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      <p>
        {mode === 'signup'
          ? 'Already have an account?'
          : "Don't have an account?"}
        {' '}
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'signup' ? 'login' : 'signup')
            setMessage('')
          }}
        >
          {mode === 'signup' ? 'Log in' : 'Register'}
        </button>
      </p>
    </div>
  )
}
