import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function SupabaseTest() {
  const [status, setStatus] = useState('Testing connection...')

  useEffect(() => {
    async function testConnection() {
      const { error } = await supabase.auth.getSession()

      if (error) {
        setStatus(`Connection error: ${error.message}`)
      } else {
        setStatus('Supabase connected successfully!')
      }
    }

    testConnection()
  }, [])

  return (
    <div style={{ padding: '30px' }}>
      <h1>Supabase Connection Test</h1>
      <p>{status}</p>
    </div>
  )
}

export default SupabaseTest