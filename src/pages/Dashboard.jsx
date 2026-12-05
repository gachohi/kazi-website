
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const { user, profile } = useAuth()

  async function logout() {
    await supabase.auth.signOut()
  }

  return (
    <div style={{ minHeight: '100vh', padding: '40px', background: '#17131d', color: '#f3eef9', boxSizing: 'border-box' }}>
      <h1>Kazi Kwa Vijana Dashboard</h1>

      <p>Logged in as: {user?.email}</p>
      <p>Account type: {profile?.account_type}</p>

      {profile?.account_type === 'escort' ? (
        <section>
          <h2>Escort Dashboard</h2>
          <p>Submit and manage your directory profile.</p>
          <p>Your new profile submissions require admin approval.</p>
        </section>
      ) : (
        <section>
          <h2>User Dashboard</h2>
          <p>Welcome! You can browse the directory.</p>
        </section>
      )}

      <button onClick={logout}>Log out</button>
    </div>
  )
}
