import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const STATUS_FILTERS = ['pending', 'approved', 'rejected', 'all']

function getReviewRecords(escorts, agencies) {
  return [
    ...escorts.map((profile) => ({
      id: profile.id,
      key: `escort-${profile.id}`,
      kind: 'escort',
      typeLabel: 'Escort',
      name: profile.name || `@${profile.username}`,
      username: profile.username || '',
      phone: profile.phone || '',
      location: [profile.neighbourhood, profile.city].filter(Boolean).join(', '),
      age: profile.age,
      description: profile.bio || '',
      status: profile.status || 'pending',
    })),
    ...agencies.map((profile) => ({
      id: profile.id,
      key: `agency-${profile.id}`,
      kind: 'agency',
      typeLabel: 'Agency',
      name: profile.name || 'Unnamed agency',
      username: '',
      phone: profile.phone || '',
      location: profile.city || '',
      age: null,
      description: profile.description || '',
      status: profile.verification_status || 'pending',
    })),
  ]
}

export default function AdminPage({ theme, onToggleTheme }) {
  const navigate = useNavigate()
  const [profiles, setProfiles] = useState([])
  const [statusFilter, setStatusFilter] = useState('pending')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [actionKey, setActionKey] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfiles() {
      setLoading(true)
      setError('')

      try {
        const [escortsResult, agenciesResult] = await Promise.all([
          supabase
            .from('escort_profiles')
            .select('id, username, name, phone, age, city, neighbourhood, bio, status'),
          supabase
            .from('agencies')
            .select('id, name, phone, city, description, verification_status'),
        ])
        const queryErrors = [escortsResult.error, agenciesResult.error].filter(Boolean)

        if (queryErrors.length) {
          throw new Error(queryErrors.map((queryError) => queryError.message).join(' '))
        }

        if (active) {
          setProfiles(getReviewRecords(escortsResult.data || [], agenciesResult.data || []))
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Submissions could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfiles()
    return () => {
      active = false
    }
  }, [refreshKey])

  const counts = {
    pending: profiles.filter((profile) => profile.status === 'pending').length,
    approved: profiles.filter((profile) => profile.status === 'approved').length,
    rejected: profiles.filter((profile) => profile.status === 'rejected').length,
  }
  const normalizedSearch = search.trim().toLowerCase()
  const visibleProfiles = profiles.filter((profile) => {
    if (statusFilter !== 'all' && profile.status !== statusFilter) return false
    if (!normalizedSearch) return true

    return [
      profile.typeLabel,
      profile.name,
      profile.username,
      profile.phone,
      profile.location,
      profile.description,
    ].some((value) => value.toLowerCase().includes(normalizedSearch))
  })

  async function reviewProfile(profile, nextStatus) {
    setActionKey(profile.key)
    setError('')
    setMessage('')

    try {
      const result = profile.kind === 'escort'
        ? await supabase
          .from('escort_profiles')
          .update({ status: nextStatus })
          .eq('id', profile.id)
          .eq('status', 'pending')
          .select('id, status')
          .maybeSingle()
        : await supabase
          .from('agencies')
          .update({ verification_status: nextStatus })
          .eq('id', profile.id)
          .eq('verification_status', 'pending')
          .select('id, verification_status')
          .maybeSingle()

      if (result.error) throw result.error
      if (!result.data) {
        throw new Error('This submission is no longer pending. Refresh the review queue.')
      }

      setProfiles((currentProfiles) => currentProfiles.map((currentProfile) => (
        currentProfile.key === profile.key
          ? { ...currentProfile, status: nextStatus }
          : currentProfile
      )))
      setMessage(`${profile.name} was ${nextStatus}.`)
    } catch (reviewError) {
      setError(reviewError.message || 'The profile status could not be changed.')
    } finally {
      setActionKey('')
    }
  }

  return (
    <main className={`app-shell theme-${theme} admin-shell`}>
      <header className="admin-page-header">
        <div>
          <span className="eyebrow">KAZI DIRECTORY / ADMINISTRATION</span>
          <h1>Profile review</h1>
          <p>Review escort and agency submissions before they appear publicly.</p>
        </div>
        <div className="admin-header-actions">
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? '☼' : '☾'}
          </button>
          <button className="button button-outline" type="button" onClick={() => navigate('/')}>Directory</button>
          <button className="button button-outline" type="button" onClick={() => setRefreshKey((key) => key + 1)}>Refresh</button>
        </div>
      </header>

      <section className="admin-summary" aria-label="Profile status counts">
        {STATUS_FILTERS.slice(0, 3).map((status) => (
          <div className={`admin-summary-cell admin-summary-${status}`} key={status}>
            <span>{status}</span>
            <strong>{counts[status]}</strong>
          </div>
        ))}
        <div className="admin-summary-cell">
          <span>Total submissions</span>
          <strong>{profiles.length}</strong>
        </div>
      </section>

      <section className="admin-review-panel">
        <div className="admin-review-toolbar">
          <label className="admin-search">
            <span>Search submissions</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, username, phone or location"
            />
          </label>
          <div className="admin-status-filters" aria-label="Filter by status">
            {STATUS_FILTERS.map((status) => (
              <button
                className={statusFilter === status ? 'admin-filter active' : 'admin-filter'}
                type="button"
                key={status}
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        {loading ? (
          <p className="admin-empty">Loading submissions...</p>
        ) : visibleProfiles.length ? (
          <div className="admin-review-list">
            {visibleProfiles.map((profile) => (
              <article className="admin-review-card" key={profile.key}>
                <header className="admin-card-header">
                  <div className="admin-card-kind" aria-hidden="true">{profile.kind === 'agency' ? 'A' : 'E'}</div>
                  <div className="admin-card-title">
                    <span>{profile.typeLabel} submission</span>
                    <h2>{profile.name}</h2>
                    {profile.username && <p>@{profile.username}</p>}
                  </div>
                  <span className={`admin-status-badge admin-status-${profile.status}`}>{profile.status}</span>
                </header>
                <div className="admin-card-details">
                  <div><span>Location</span><strong>{profile.location || 'Not provided'}</strong></div>
                  <div><span>Phone</span><strong>{profile.phone || 'Not provided'}</strong></div>
                  {profile.age && <div><span>Age</span><strong>{profile.age}</strong></div>}
                </div>
                <p className="admin-card-description">{profile.description || 'No description provided.'}</p>
                {profile.status === 'pending' && (
                  <footer className="admin-card-actions">
                    <button
                      className="admin-action admin-action-approve"
                      type="button"
                      disabled={actionKey === profile.key}
                      onClick={() => reviewProfile(profile, 'approved')}
                    >
                      {actionKey === profile.key ? 'Saving...' : 'Approve profile'}
                    </button>
                    <button
                      className="admin-action admin-action-reject"
                      type="button"
                      disabled={actionKey === profile.key}
                      onClick={() => reviewProfile(profile, 'rejected')}
                    >
                      Reject
                    </button>
                  </footer>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="admin-empty">No submissions match these filters.</p>
        )}
      </section>
    </main>
  )
}
