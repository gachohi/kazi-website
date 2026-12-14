import { useEffect, useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import PasswordField from './components/PasswordField'
import AuthPage from './pages/AuthPage'
import AdminPage from './pages/AdminPage'
import Dashboard from './pages/Dashboard'
import { supabase } from './lib/supabase'

async function signUpRegistration(
  email,
  password,
  accountType,
  userMetadata = {},
  allowEmailConfirmation = false,
  allowExistingAccountLogin = true
) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
      data: { account_type: accountType, ...userMetadata },
    },
  })

  if (error) {
    const errorCode = typeof error.code === 'string' ? error.code : ''
    const errorMessage = typeof error.message === 'string' ? error.message.toLowerCase() : ''
    const existingAccount =
      errorCode === 'user_already_exists' ||
      errorMessage.includes('already registered') ||
      errorMessage.includes('already exists')

    if (!existingAccount || !allowExistingAccountLogin) throw error

    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (loginError) {
      if (
        loginError.code === 'invalid_credentials' ||
        loginError.message?.toLowerCase() === 'invalid login credentials'
      ) {
        throw new Error(
          "An account already exists with this email, but the password did not match. Use that account's password or reset it, then try again."
        )
      }
      throw loginError
    }
    return { user: loginData.user, session: loginData.session }
  }
  if (!data.user) throw new Error('Supabase did not return a user.')
  if (
    !allowExistingAccountLogin &&
    !data.session &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    throw new Error('An account already exists with this email address.')
  }
  if (!data.session && !allowEmailConfirmation) {
    throw new Error(
      'The account was created, but no active session was returned. Check the email confirmation setting before saving the profile.'
    )
  }

  return { user: data.user, session: data.session }
}

function getRegistrationErrorMessage(error) {
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string') return error

  if (error && typeof error === 'object') {
    const message = typeof error.message === 'string' ? error.message : ''
    const details = typeof error.details === 'string' ? error.details : ''
    const hint = typeof error.hint === 'string' ? error.hint : ''
    const code = typeof error.code === 'string' ? error.code : ''
    const description = [message, details, hint].filter(Boolean).join(' ')

    if (description && code) return `${description} (code: ${code})`
    if (description) return description
    if (code) return `Registration failed (code: ${code}).`
  }

  return 'Registration failed. Please try again.'
}

const CITIES = ['Nairobi', 'Machakos', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret']
const POPULAR_COUNTIES = ['Machakos', 'Mombasa', 'Nairobi', 'Nakuru']
const NEIGHBOURHOODS = [
  'Allsops', 'Athi River', 'Banana', 'Buru Buru', 'Chokaa', 'Dagoretti',
  'Dandora', 'Donholm', 'Eastlands', 'Eastleigh', 'Embakasi', 'Garden City',
  'Githurai 44', 'Githurai 45', 'Homeland', 'Hurlingham', 'Huruma',
  'Imara Daima', 'Jamhuri', 'Joska', 'Juja', 'Kabete', 'Kahawa Sukari',
  'Kahawa Wendani', 'Kahawa West', 'Kamulu', 'Kangemi', 'Karen',
  'Kariobangi', 'Kasarani', 'Kawangware', 'Kayole', 'Kenyatta Road',
  'Kibera', 'Kikuyu', 'Kileleshwa', 'Kilimani', 'Kitengela', 'Kitisuru',
  'Komarock', 'Langata', 'Lavington', 'Loresho', 'Madaraka', 'Makadara',
  'Malaa', 'Mathare', 'Milimani', 'Mlolongo', 'Muthaiga', 'Muthangari',
  'Muthurwa', 'Mwiki', 'Nairobi Town', 'Nairobi West', 'Ndenderu', 'Ngara',
  'Ngong', 'Ngumba', 'Njiru', 'Ongata Rongai', 'Pangani', 'Parklands',
  'Riverside', 'Roasters', 'Roysambu', 'Ruai', 'Ruaka', 'Ruaraka', 'Ruiru',
  'Runda', 'Saika', 'South B', 'South C', 'Syokimau', 'Thika', 'Thome',
  'Umoja', 'Upper Hill', 'Utawala', 'Uthiru', 'Westlands', 'Nyali',
  'Westlands, Mombasa', 'Nakuru Town', 'Eldoret Town',
]
const SERVICES = [
  'OWO (Oral without condom)',
  'CIM (Come in mouth)',
  'COB (Come on body)',
  'DFK (Deep french kissing)',
  'Anal Rimming (Licking anus)',
  'Striptease & Lapdance',
  'Golden shower',
  'GFE (Girlfriend experience)',
  'Fetishism',
  'Extraball (Having sex multiple times)',
  'LT (Long Time; Usually overnight/sleep over)',
  'Deep Tissue Massage therapy',
  'Professional massage',
  'Hot stone massage',
  'Party Companion',
  'Lesbian sex show',
  'Face sitting',
  'Webcam sex (phone sex & video call)',
  'Travel Companion',
  'Fantasies Roleplay and costumes',
  'Blow job (bj)',
  'Tie and tease',
  'Masturbation',
  'Teabagging',
  'Raw sex',
  'Manicure & Pedicure',
  'O-Level (Oral sex)',
  'COF (Come on face)',
  'Swallow',
  'A-Level (Anal sex) - Ass fuck',
  '69 (69 sex position) - Reverse oral',
  'Erotic Tantric massage',
  'Couples (group sex)',
  'Threesome',
  'Sex toys',
  'Domination',
  'Full Body To Body Nuru massage - Nude',
  'Swedish massage',
  'Thai massage',
  'Massage with happy ending sex extras',
  'Vaginal sex (pussy fuck)',
  'Romantic date',
  'Deep Throat',
  'Squirting',
  'Strapon dildo',
  'Hand job',
  'BDSM',
  'Pegging',
  'Cum on breasts (boobs/tits)',
  'Giving hardsports',
  'Double Penetration',
]
const PUBLIC_SERVICES = [
  'Dinner dates',
  'Social events',
  'Travel companionship',
  'Conversation',
  'Movie outings',
  'Private companionship',
]
const ORIENTATIONS = [
  'Straight', 'Gay', 'Bisexual', 'Pansexual', 'Queer', 'Asexual', 'Other',
  'Prefer not to say',
]
const SEEDS = [
  ['mikael_k', 27, 'Nairobi', 'Westlands', 'Thoughtful company with a love for good food and live music.', 'Straight', 'Live music, cooking', false],
  ['james_nairobi', 31, 'Nairobi', 'Kilimani', 'Warm company for a relaxed evening, a concert, or dinner.', 'Bisexual', 'Reading, travel', false],
  ['samuel_m', 29, 'Nairobi', 'Karen', 'Friendly, punctual, and happy to plan a low-key day out.', 'Straight', 'Hiking, films', true],
  ['daniel_k', 34, 'Nairobi', 'Lavington', 'A calm companion who enjoys art, conversation, and coffee.', 'Gay', 'Art, coffee', false],
  ['kevin_254', 26, 'Nairobi', 'Parklands', 'Outgoing and curious. I enjoy meeting people and exploring new places.', 'Straight', 'Football, food', false],
  ['brian_w', 32, 'Nairobi', 'Kileleshwa', 'Polite company for dinners, events, and weekend plans.', 'Straight', 'Jazz, fitness', true],
  ['eli_n', 28, 'Nairobi', 'Runda', 'Thoughtful, discreet, and always up for a great conversation.', 'Pansexual', 'Travel, books', false],
  ['matthew_k', 30, 'Nairobi', 'Upper Hill', 'Professional and friendly, with a soft spot for live jazz.', 'Straight', 'Jazz, swimming', false],
  ['tony_m', 25, 'Nairobi', 'Nairobi CBD', 'Cheerful company for a city stroll or a new restaurant.', 'Bisexual', 'Photography, cafés', false],
  ['david_oo', 35, 'Nairobi', 'South B', 'Relaxed and considerate. I enjoy good conversation and culture.', 'Straight', 'Museums, cooking', true],
  ['felix_o', 29, 'Nairobi', 'South C', 'Easy to talk to and happy to make an occasion special.', 'Gay', 'Dance, travel', false],
  ['ian_k', 33, 'Nairobi', 'Langata', 'Grounded, respectful, and fond of the outdoors.', 'Straight', 'Nature, cycling', false],
  ['mark_w', 27, 'Nairobi', 'Donholm', 'A friendly face for a meal, event, or laid-back afternoon.', 'Straight', 'Gaming, films', true],
  ['peter_n', 36, 'Nairobi', 'Eastleigh', 'Mature company with a love for local cuisine and history.', 'Straight', 'History, food', false],
  ['alex_m', 28, 'Nairobi', 'Rongai', 'Open-minded and upbeat, with a sense of adventure.', 'Queer', 'Road trips, music', false],
  ['chris_k', 31, 'Nairobi', 'Ngong', 'Kind, attentive company for a quiet evening or an outing.', 'Bisexual', 'Hiking, podcasts', false],
  ['noah_o', 26, 'Nairobi', 'Thika Road', 'Sociable and spontaneous, ready to discover somewhere new.', 'Straight', 'Football, travel', false],
  ['jordan_m', 30, 'Mombasa', 'Nyali', 'Relaxed coastal company for dinners and scenic walks.', 'Pansexual', 'Swimming, cooking', false],
  ['andrew_k', 34, 'Kisumu', 'Milimani', 'Considerate and articulate, with a passion for the arts.', 'Straight', 'Theatre, reading', true],
  ['collins_o', 29, 'Nakuru', 'Nakuru Town', 'Friendly, dependable, and happy to plan around your interests.', 'Straight', 'Cycling, music', false],
]

const SAMPLE_PROFILES = SEEDS.map(
  ([username, age, city, neighbourhood, bio, orientation, hobbies, smokes], index) => ({
    id: `sample-${index + 1}`,
    username,
    age,
    city,
    neighbourhood,
    bio,
    orientation,
    hobbies,
    smokes,
    services: [
      SERVICES[index % SERVICES.length],
      SERVICES[(index + 3) % SERVICES.length],
      SERVICES[(index + 6) % SERVICES.length],
    ],
    rates: { hourly: 3500 + index * 250, twoHours: 6000 + index * 400, overnight: 18000 + index * 700 },
    isSample: true,
  }),
)
const EMPTY_FILTERS = { city: '', neighbourhood: '', minAge: '', maxAge: '' }
const MAX_PROFILE_MEDIA_SIZE = 50 * 1024 * 1024
const PROFILE_MEDIA_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
}

function getProfileMediaConfig(profileType) {
  return profileType === 'agency'
    ? { table: 'agency_media', profileIdColumn: 'agency_id', bucket: 'agency-media' }
    : { table: 'escort_media', profileIdColumn: 'escort_profile_id', bucket: 'escort-media' }
}

function mapEscortProfile(record, isOwnerProfile = false) {
  const isApproved = record.status === 'approved'
  return {
    id: `escort-${record.id}`,
    recordId: record.id,
    profileType: 'escort',
    username: record.username || record.name || 'escort',
    phone: record.phone || '',
    age: Number(record.age),
    city: record.city || '',
    neighbourhood: record.neighbourhood || '',
    bio: record.bio || '',
    orientation: record.orientation || '',
    hobbies: record.hobbies || '',
    smokes: Boolean(record.smokes),
    services: Array.isArray(record.services) ? record.services : [],
    rates: {
      hourly: record.hourly_rate,
      twoHours: record.two_hour_rate,
      overnight: record.overnight_rate,
    },
    verificationStatus: record.status,
    isApproved,
    isOwnerProfile,
    isPreview: isOwnerProfile && !isApproved,
  }
}

function mapAgencyProfile(record, isOwnerProfile = false) {
  const isApproved = record.verification_status === 'approved'
  return {
    id: `agency-${record.id}`,
    recordId: record.id,
    profileType: 'agency',
    name: record.name || 'Agency',
    username: record.name || 'agency',
    phone: record.phone || '',
    age: null,
    city: record.city || '',
    neighbourhood: '',
    bio: record.description || '',
    orientation: '',
    hobbies: '',
    smokes: false,
    services: [],
    rates: {},
    verificationStatus: record.verification_status,
    isApproved,
    isOwnerProfile,
    isPreview: isOwnerProfile && !isApproved,
  }
}

function sanitizeText(value) {
  return value.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001F\u007F]/g, '')
}

function sanitizeUsername(value) {
  return value.toLowerCase()
}

function getUsernameError(value) {
  if (value.length < 3) return 'Username must be at least 3 characters.'
  if (value.length > 30) return 'Username must be no more than 30 characters.'
  if (!/^[a-z0-9_]+$/.test(value)) {
    return 'Username can only contain lowercase letters, numbers, and underscores.'
  }
  return ''
}

function getAge(dateString) {
  if (!dateString) return 0
  const birthDate = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(birthDate.getTime())) return 0
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  if (
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
  ) age -= 1
  return age
}

function getAdultCutoffDate() {
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - 18)
  return `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`
}

function neighbourhoodsFor(city) {
  const byCity = {
    Nairobi: NEIGHBOURHOODS.filter((name) => !['Nyali', 'Westlands, Mombasa', 'Nakuru Town', 'Eldoret Town'].includes(name)),
    Machakos: ['Athi River', 'Kitengela', 'Malaa', 'Mlolongo', 'Syokimau'],
    Mombasa: ['Nyali', 'Westlands, Mombasa'],
    Kisumu: ['Milimani'],
    Nakuru: ['Nakuru Town'],
    Eldoret: ['Eldoret Town'],
  }
  return city ? byCity[city] || [] : NEIGHBOURHOODS
}

function FieldLabel({ htmlFor, children, required = false }) {
  return (
    <label htmlFor={htmlFor}>
      {children}{required && <span className="required-mark" aria-label="required"> *</span>}
    </label>
  )
}

function FilterFields({ idPrefix, filters, onChange, onReset, showReset = false }) {
  const update = (key, value) => onChange({ ...filters, [key]: value })
  return (
    <div className="filter-fields">
      <div className="filter-field">
        <FieldLabel htmlFor={`${idPrefix}-city`}>City</FieldLabel>
        <select id={`${idPrefix}-city`} value={filters.city} onChange={(event) => onChange({ ...filters, city: event.target.value, neighbourhood: '' })}>
          <option value="">All cities</option>
          {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
        </select>
      </div>
      <div className="filter-field">
        <FieldLabel htmlFor={`${idPrefix}-neighbourhood`}>Neighbourhood</FieldLabel>
        <select id={`${idPrefix}-neighbourhood`} value={filters.neighbourhood} onChange={(event) => update('neighbourhood', event.target.value)}>
          <option value="">All neighbourhoods</option>
          {neighbourhoodsFor(filters.city).map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>
      <div className="filter-field age-field">
        <FieldLabel htmlFor={`${idPrefix}-min-age`}>Min age</FieldLabel>
        <input id={`${idPrefix}-min-age`} type="number" min="18" max="99" placeholder="18" value={filters.minAge} onChange={(event) => update('minAge', event.target.value)} />
      </div>
      <div className="filter-field age-field">
        <FieldLabel htmlFor={`${idPrefix}-max-age`}>Max age</FieldLabel>
        <input id={`${idPrefix}-max-age`} type="number" min="18" max="99" placeholder="99" value={filters.maxAge} onChange={(event) => update('maxAge', event.target.value)} />
      </div>
      {showReset && <button className="button button-outline filter-reset" type="button" onClick={onReset}>Reset filters</button>}
    </div>
  )
}

function ProfileCard({ profile, onOpen }) {
  const isAgency = profile.profileType === 'agency'
  const displayName = isAgency ? profile.name : `@${profile.username}`
  const location = [profile.neighbourhood, profile.city].filter(Boolean).join(', ')
  const badge = profile.isPreview ? 'Preview' : profile.isApproved ? 'Approved' : 'Sample'

  return (
    <a
      className="profile-card"
      href={`#profile-${profile.id}`}
      aria-label={`View ${isAgency ? 'agency' : 'escort'} profile for ${displayName}`}
      onClick={(event) => { event.preventDefault(); onOpen(profile) }}
    >
      <div className={`portrait portrait-${profile.id.length % 5}`} aria-hidden="true">
        <span>{displayName.replace(/^@/, '').slice(0, 2).toUpperCase()}</span><span className="portrait-mark">{isAgency ? 'AG' : '18+'}</span>
      </div>
      <div className="profile-card-content">
        <div className="profile-title-row">
          <h3>{displayName}</h3>
          <span className="sample-badge">{badge}</span>
        </div>
        <p className="profile-location">{location}{profile.age ? <> <span>·</span> {profile.age}</> : null}</p>
        <p className="profile-bio">{profile.bio}</p>
        {profile.services.length > 0 && <div className="card-services">
          <span className="card-services-label">Chosen services</span>
          <div className="card-tags">{profile.services.map((service) => <span className="tag" key={service}>{service}</span>)}</div>
        </div>}
        <span className="card-link-hint">View profile <span>↗</span></span>
      </div>
    </a>
  )
}

function ProfileList({ profiles, onOpen }) {
  if (!profiles.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">⌕</span>
        <h3>No profiles found in this area</h3>
        <p>Would you like to join the directory?</p>
        <button className="button button-primary" type="button" onClick={() => onOpen(null)}>Register here</button>
      </div>
    )
  }
  return <div className="profile-grid">{profiles.map((profile) => <ProfileCard key={profile.id} profile={profile} onOpen={onOpen} />)}</div>
}

function ProfileMediaGallery({ profile }) {
  const { user } = useAuth()
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [removingId, setRemovingId] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [viewingIndex, setViewingIndex] = useState(-1)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const canManage = profile.isOwnerProfile && Boolean(user)

  useEffect(() => {
    let active = true

    async function loadMedia() {
      if (!profile.recordId) {
        setMedia([])
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const mediaConfig = getProfileMediaConfig(profile.profileType)
        const { data: records, error: recordsError } = await supabase
          .from(mediaConfig.table)
          .select('id, storage_path, media_type')
          .eq(mediaConfig.profileIdColumn, profile.recordId)
          .order('created_at', { ascending: true })

        if (recordsError) throw recordsError
        if (!records?.length) {
          if (active) setMedia([])
          return
        }

        const { data: signedUrls, error: signedUrlError } = await supabase
          .storage
          .from(mediaConfig.bucket)
          .createSignedUrls(records.map((record) => record.storage_path), 3600)

        if (signedUrlError) throw signedUrlError

        const urlsByPath = new Map(
          (signedUrls || []).map((item) => [item.path, item.signedUrl])
        )
        const recordsWithUrls = records.map((record) => ({
          ...record,
          url: urlsByPath.get(record.storage_path),
        }))

        if (recordsWithUrls.some((record) => !record.url)) {
          throw new Error('Some profile media could not be opened. Please refresh the page.')
        }

        if (active) setMedia(recordsWithUrls)
      } catch (loadError) {
        if (active) setError(loadError.message || 'Profile media could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMedia()
    return () => {
      active = false
    }
  }, [profile.profileType, profile.recordId, refreshKey])

  useEffect(() => {
    if (viewingIndex < 0) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setViewingIndex(-1)
      if (event.key === 'ArrowLeft') {
        setViewingIndex((index) => (index - 1 + media.length) % media.length)
      }
      if (event.key === 'ArrowRight') {
        setViewingIndex((index) => (index + 1) % media.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [viewingIndex, media.length])

  async function addMedia(files) {
    if (!files.length || !user || !profile.recordId) return

    const invalidType = files.find((file) => !PROFILE_MEDIA_TYPES[file.type])
    if (invalidType) {
      setError(`"${invalidType.name}" is not a supported image or video format.`)
      return
    }

    const oversizedFile = files.find((file) => file.size > MAX_PROFILE_MEDIA_SIZE)
    if (oversizedFile) {
      setError(`"${oversizedFile.name}" exceeds the 50 MB file limit.`)
      return
    }

    setUploading(true)
    setError('')
    setMessage('')
    let uploadedCount = 0

    try {
    const mediaConfig = getProfileMediaConfig(profile.profileType)
      for (const file of files) {
        const extension = PROFILE_MEDIA_TYPES[file.type]
        const storagePath = `${user.id}/${profile.profileType}/${profile.recordId}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase
          .storage
        .from(mediaConfig.bucket)
          .upload(storagePath, file, {
            cacheControl: '3600',
            contentType: file.type,
            upsert: false,
          })

        if (uploadError) throw uploadError

        const { error: recordError } = await supabase
        .from(mediaConfig.table)
          .insert({
            owner_id: user.id,
            storage_path: storagePath,
            media_type: file.type.startsWith('image/') ? 'image' : 'video',
            mime_type: file.type,
            size_bytes: file.size,
          [mediaConfig.profileIdColumn]: profile.recordId,
          })

        if (recordError) {
          const { error: cleanupError } = await supabase
            .storage
          .from(mediaConfig.bucket)
            .remove([storagePath])

          if (cleanupError) {
            throw new Error(`${recordError.message} The uploaded file could not be cleaned up: ${cleanupError.message}`)
          }
          throw recordError
        }

        uploadedCount += 1
      }

      setMessage(`${uploadedCount} ${uploadedCount === 1 ? 'file was' : 'files were'} added to your profile.`)
      setRefreshKey((key) => key + 1)
    } catch (uploadError) {
      setError(uploadError.message || 'The selected media could not be uploaded.')
      if (uploadedCount > 0) setRefreshKey((key) => key + 1)
    } finally {
      setUploading(false)
    }
  }

  async function removeMedia(item) {
    setRemovingId(item.id)
    setError('')
    setMessage('')

    try {
      const mediaConfig = getProfileMediaConfig(profile.profileType)
      const { error: storageError } = await supabase
        .storage
        .from(mediaConfig.bucket)
        .remove([item.storage_path])

      if (storageError) throw storageError

      setMedia((current) => current.filter((entry) => entry.id !== item.id))
      const { error: recordError } = await supabase
        .from(mediaConfig.table)
        .delete()
        .eq('id', item.id)
        .eq('owner_id', user.id)

      if (recordError) {
        throw new Error(`The file was removed, but its profile record could not be cleared: ${recordError.message}`)
      }

      setMessage('Media removed from your profile.')
    } catch (removeError) {
      setError(removeError.message || 'The selected media could not be removed.')
    } finally {
      setRemovingId('')
    }
  }

  if (!profile.recordId || (!loading && !media.length && !canManage && !error)) return null

  const viewingMedia = media[viewingIndex]

  return (
    <section className="profile-media-gallery" aria-label="Profile images and videos">
      <header className="profile-media-heading">
        <div>
          <span className="eyebrow">PROFILE GALLERY</span>
          <h2>Photos and videos</h2>
        </div>
        {canManage && (
          <label className={`button button-primary media-upload-button${uploading ? ' is-disabled' : ''}`}>
            {uploading ? 'Uploading...' : 'Add images or videos'}
            <input
              type="file"
              accept={Object.keys(PROFILE_MEDIA_TYPES).join(',')}
              multiple
              disabled={uploading || Boolean(removingId)}
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files || [])
                event.currentTarget.value = ''
                addMedia(files)
              }}
            />
          </label>
        )}
      </header>

      {canManage && <p className="profile-media-note">Images and videos up to 50 MB each. Your media appears publicly only when your profile is approved.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      {loading ? (
        <p className="profile-media-empty">Loading profile media...</p>
      ) : media.length ? (
        <div className="profile-media-grid">
          {media.map((item, index) => (
            <article className="profile-media-item" key={item.id}>
              <button
                className="profile-media-preview"
                type="button"
                aria-label={`View ${item.media_type} ${index + 1}`}
                onClick={() => setViewingIndex(index)}
              >
                {item.media_type === 'image'
                  ? <img src={item.url} alt={`${profile.name || profile.username || 'Profile'} gallery image ${index + 1}`} loading="lazy" />
                  : <><video src={item.url} muted playsInline preload="metadata" /><span className="profile-media-play" aria-hidden="true">▶</span></>}
              </button>
              {canManage && (
                <button
                  className="profile-media-remove"
                  type="button"
                  disabled={Boolean(removingId)}
                  onClick={() => removeMedia(item)}
                >
                  {removingId === item.id ? 'Removing...' : 'Remove'}
                </button>
              )}
            </article>
          ))}
        </div>
      ) : canManage ? (
        <p className="profile-media-empty">You have not added any photos or videos yet.</p>
      ) : null}

      {viewingMedia && (
        <div
          className="media-viewer-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewingIndex(-1)
          }}
        >
          <section className="media-viewer" role="dialog" aria-modal="true" aria-label={`Viewing ${viewingMedia.media_type}`}>
            <button className="media-viewer-close" type="button" aria-label="Close viewer" onClick={() => setViewingIndex(-1)}>×</button>
            {media.length > 1 && (
              <>
                <button
                  className="media-viewer-nav media-viewer-prev"
                  type="button"
                  aria-label="Previous media"
                  onClick={() => setViewingIndex((index) => (index - 1 + media.length) % media.length)}
                >
                  ‹
                </button>
                <button
                  className="media-viewer-nav media-viewer-next"
                  type="button"
                  aria-label="Next media"
                  onClick={() => setViewingIndex((index) => (index + 1) % media.length)}
                >
                  ›
                </button>
              </>
            )}
            {viewingMedia.media_type === 'image'
              ? <img className="media-viewer-content" src={viewingMedia.url} alt={`${profile.name || profile.username || 'Profile'} gallery image`} />
              : <video className="media-viewer-content" src={viewingMedia.url} controls autoPlay playsInline />}
            <span className="media-viewer-count">{viewingIndex + 1} / {media.length}</span>
          </section>
        </div>
      )}
    </section>
  )
}

function ProfileDetail({ profile, onBack }) {
  const isAgency = profile.profileType === 'agency'
  const location = [profile.city, profile.neighbourhood].filter(Boolean).join(', ')
  const displayName = isAgency ? profile.name : `@${profile.username}`
  const badge = profile.isPreview ? 'Preview' : profile.isApproved ? 'Approved' : 'Sample'
  const status = profile.verificationStatus || 'pending'

  if (isAgency) {
    return (
      <section className="page-section profile-detail">
        <button className="text-button back-link" type="button" onClick={onBack}>← Back to profiles</button>
        {profile.isOwnerProfile && (
          <div className="preview-notice">
            {profile.isApproved
              ? 'Your approved profile is publicly visible in the directory.'
              : `Private preview. Only you can see this profile while it is ${status === 'pending' ? 'pending approval' : `not approved (${status})`}.`}
          </div>
        )}
        <article className="agency-profile-card">
          <header className="agency-profile-header">
            <div className="agency-profile-mark" aria-hidden="true">AG</div>
            <div className="agency-profile-heading">
              <div className="detail-title-row">
                <span className="eyebrow">{profile.isPreview ? 'AGENCY PREVIEW' : profile.isApproved ? 'APPROVED AGENCY' : 'AGENCY PROFILE'}</span>
                <span className="sample-badge">{badge}</span>
              </div>
              <h1>{profile.name}</h1>
              {location && <p className="profile-location detail-location">{location}</p>}
            </div>
          </header>
          <div className="agency-profile-content">
            <section className="agency-profile-about">
              <span className="eyebrow">ABOUT THE AGENCY</span>
              <p>{profile.bio || 'No agency description provided.'}</p>
            </section>
            <aside className="agency-profile-contact">
              <span className="eyebrow">CONTACT</span>
              {profile.phone
                ? <a className="button button-primary" href={`tel:${profile.phone}`}>Call {profile.phone}</a>
                : <p>No phone number provided.</p>}
            </aside>
          </div>
        </article>
        <ProfileMediaGallery profile={profile} />
      </section>
    )
  }

  return (
    <section className="page-section profile-detail">
      <button className="text-button back-link" type="button" onClick={onBack}>← Back to profiles</button>
      {profile.isOwnerProfile && (
        <div className="preview-notice">
          {profile.isApproved
            ? 'Your approved profile is publicly visible in the directory.'
            : `Private preview. Only you can see this profile while it is ${status === 'pending' ? 'pending approval' : `not approved (${status})`}.`}
        </div>
      )}
      <div className="detail-layout">
        <div className={`detail-portrait portrait-${profile.id.length % 5}`} aria-hidden="true">
        <span>{displayName.replace(/^@/, '').slice(0, 2).toUpperCase()}</span><span className="portrait-mark">18+</span>
        </div>
        <div className="detail-copy">
          <div className="detail-title-row">
            <span className="eyebrow">
            {profile.isPreview ? 'PROFILE PREVIEW' : profile.isApproved ? 'APPROVED PROFILE' : 'SAMPLE PROFILE'}
            </span>
            <span className="sample-badge">{badge}</span>
          </div>
          <h1>{displayName}</h1>
          <p className="profile-location detail-location">
            {location}{profile.age ? <> <span>·</span> {profile.age} years</> : null}
          </p>
          <p className="detail-bio">{profile.bio}</p>
          {profile.phone && (
            <div className="detail-facts profile-contact">
              <div><span>Phone number</span><strong><a className="profile-phone" href={`tel:${profile.phone}`}>{profile.phone}</a></strong></div>
            </div>
          )}
          {!isAgency && <>
            <div className="detail-facts">
              <div><span>Sexual orientation</span><strong>{profile.orientation || 'Not specified'}</strong></div>
              <div><span>Smoking</span><strong>{profile.smokes ? 'Yes' : 'No'}</strong></div>
              <div><span>Hobbies</span><strong>{Array.isArray(profile.hobbies) ? profile.hobbies.join(', ') : profile.hobbies || 'Not specified'}</strong></div>
            </div>
            {profile.services.length > 0 && <>
              <h2>Chosen services</h2>
              <div className="detail-services">{profile.services.map((service) => <span className="tag" key={service}>{service}</span>)}</div>
            </>}
            <h2>Rates</h2>
            <div className="rates-list">
              {[['Hourly', profile.rates.hourly], ['Two hours', profile.rates.twoHours], ['Overnight', profile.rates.overnight]].map(([label, rate]) => (
                <div key={label}><span>{label}</span><strong>{rate ? `KES ${Number(rate).toLocaleString()}` : 'Contact for details'}</strong></div>
              ))}
            </div>
          </>}
        </div>
      </div>
      <ProfileMediaGallery profile={profile} />
    </section>
  )
}

function IndependentRegistrationForm({ onCancel, onComplete }) {
  const [form, setForm] = useState({
    username: '', name: '', password: '', email: '', phone: '', birthDate: '',
    city: '', neighbourhood: '', orientation: '', hobbies: '', smokes: '',
    bio: '', services: [], hourlyRate: '', twoHourRate: '', overnightRate: '', terms: false,
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const toggleService = (service) => setForm((current) => ({
    ...current,
    services: current.services.includes(service)
      ? current.services.filter((item) => item !== service)
      : [...current.services, service],
  }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    const usernameError = getUsernameError(form.username)
    if (usernameError) {
      setError(usernameError)
      return
    }
    const age = getAge(form.birthDate)
    if (age < 18) { setError('You must be at least 18 years old to register.'); return }
    if (!form.services.length) { setError('Choose at least one service.'); return }
    const clean = Object.fromEntries(Object.entries(form).map(([key, value]) => [
      key, typeof value === 'string' ? sanitizeText(value).trim() : value,
    ]))
    const hobbies = clean.hobbies.split(',').map((hobby) => hobby.trim()).filter(Boolean)
    if (!hobbies.length) { setError('Enter at least one hobby or interest.'); return }
    let accountCreated = false
    setSubmitting(true)

    try {

const { user, session } = await signUpRegistration(
  clean.email,
  clean.password,
  'escort',
  { name: clean.name, username: clean.username }
)

accountCreated = true

// Confirm that Supabase has an active authenticated session.
if (!session) {
  throw new Error('No active Supabase session. Please log in and try again.')
}

// Verify the authenticated user.
const {
  data: { user: authenticatedUser },
  error: authError,
} = await supabase.auth.getUser()

if (authError) throw authError

if (!authenticatedUser || authenticatedUser.id !== user.id) {
  throw new Error('Authenticated user could not be verified.')
}

// Save the escort profile.
const { data, error: insertError } = await supabase
  .from('escort_profiles')
  .insert({
    owner_id: authenticatedUser.id,
    username: clean.username,
    name: clean.name,
    phone: clean.phone,
    age,
    age_confirmed: age >= 18,
    consent_confirmed: clean.terms === true,
    status: 'pending',
    city: clean.city,
    neighbourhood: clean.neighbourhood,
    orientation: clean.orientation,
    hobbies,
    smokes: clean.smokes,
    bio: clean.bio,
    services: clean.services,
    hourly_rate: Number(clean.hourlyRate),
    two_hour_rate: Number(clean.twoHourRate),
    overnight_rate: Number(clean.overnightRate),
    verification_status: 'pending',
  })
  .select('id, name')
  .single()

if (insertError) throw insertError
if (!data) throw new Error('The escort application was not returned after saving.')

if (data.name !== clean.name) {
  throw new Error('The saved escort name did not match the name submitted.')
}

      setSuccess('Account created and escort application submitted for review.')
      setForm((current) => ({ ...current, password: '' }))
      onComplete()
    } catch (submitError) {
      const details = getRegistrationErrorMessage(submitError)
      setError(
        accountCreated
          ? `Your account was created, but the escort application could not be saved: ${details}`
          : details
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="registration-form" onSubmit={submit}>
      <div className="form-heading">
        <button className="text-button" type="button" onClick={onCancel}>← Registration options</button>
        <span className="eyebrow">Independent escort</span>
        <h2>Create your profile</h2>
        <p>Fields marked <span className="required-mark">*</span> are required.</p>
      </div>
      <div className="form-section">
        <h3>Account and contact</h3>
        <div className="form-grid">
          <div className="form-field"><FieldLabel htmlFor="escort-username" required>Username</FieldLabel><input id="escort-username" name="username" required minLength="3" pattern="[a-z0-9_]{3,30}" title="3-30 characters: lowercase letters, numbers, and underscores only" autoComplete="username" value={form.username} onChange={(e) => update('username', sanitizeUsername(e.target.value))} /><small>3-30 characters: lowercase letters, numbers, and underscores only.</small></div>
          <div className="form-field"><FieldLabel htmlFor="escort-name" required>Name</FieldLabel><input id="escort-name" required maxLength="100" autoComplete="name" value={form.name} onChange={(e) => update('name', sanitizeText(e.target.value))} /></div>
          <div className="form-field"><FieldLabel htmlFor="escort-password" required>Password</FieldLabel><PasswordField id="escort-password" required minLength="8" autoComplete="new-password" value={form.password} onChange={(e) => update('password', e.target.value)} /><small>At least 8 characters. Passwords are never added to your profile.</small></div>
          <div className="form-field"><FieldLabel htmlFor="escort-email" required>Email</FieldLabel><input id="escort-email" type="email" required autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} /></div>
          <div className="form-field"><FieldLabel htmlFor="escort-phone" required>Phone</FieldLabel><input id="escort-phone" type="tel" required maxLength="24" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', sanitizeText(e.target.value))} /></div>
          <div className="form-field"><FieldLabel htmlFor="escort-dob" required>Date of birth</FieldLabel><input id="escort-dob" type="date" required max={getAdultCutoffDate()} value={form.birthDate} onChange={(e) => update('birthDate', e.target.value)} /><small>You must be 18 or older.</small></div>
        </div>
      </div>
      <div className="form-section">
        <h3>Location and profile</h3>
        <div className="form-grid">
          <div className="form-field"><FieldLabel htmlFor="escort-city" required>City</FieldLabel><select id="escort-city" required value={form.city} onChange={(e) => setForm((current) => ({ ...current, city: e.target.value, neighbourhood: '' }))}><option value="">Choose a city</option>{CITIES.map((city) => <option key={city}>{city}</option>)}</select></div>
          <div className="form-field"><FieldLabel htmlFor="escort-neighbourhood" required>Neighbourhood</FieldLabel><select id="escort-neighbourhood" required value={form.neighbourhood} onChange={(e) => update('neighbourhood', e.target.value)}><option value="">Choose a neighbourhood</option>{neighbourhoodsFor(form.city).map((name) => <option key={name}>{name}</option>)}</select></div>
          <div className="form-field"><FieldLabel htmlFor="escort-orientation" required>Sexual orientation</FieldLabel><select id="escort-orientation" required value={form.orientation} onChange={(e) => update('orientation', e.target.value)}><option value="">Choose an option</option>{ORIENTATIONS.map((option) => <option key={option}>{option}</option>)}</select></div>
          <div className="form-field"><FieldLabel htmlFor="escort-smokes" required>Do you smoke?</FieldLabel><select id="escort-smokes" required value={form.smokes} onChange={(e) => update('smokes', e.target.value)}><option value="">Choose an option</option><option>No</option><option>Yes</option></select></div>
          <div className="form-field form-field-wide"><FieldLabel htmlFor="escort-hobbies" required>Hobbies and interests</FieldLabel><input id="escort-hobbies" required maxLength="160" value={form.hobbies} onChange={(e) => update('hobbies', sanitizeText(e.target.value))} /><small>Separate multiple hobbies with commas.</small></div>
          <div className="form-field form-field-wide"><FieldLabel htmlFor="escort-bio" required>About you</FieldLabel><textarea id="escort-bio" required rows="4" maxLength="500" value={form.bio} onChange={(e) => update('bio', sanitizeText(e.target.value))} /></div>
        </div>
      </div>
      <div className="form-section">
        <h3>Services and rates</h3>
        <fieldset className="service-options">
          <legend>Select at least one service <span className="required-mark">*</span></legend>
          <div className="check-grid">{[SERVICES.slice(0, 26), SERVICES.slice(26)].map((column, index) => <div className="service-column" key={index}>{column.map((service) => <label className="check-option" key={service}><input type="checkbox" checked={form.services.includes(service)} onChange={() => toggleService(service)} /><span>{service}</span></label>)}</div>)}</div>
        </fieldset>
        <div className="form-grid rates-grid">
          <div className="form-field"><FieldLabel htmlFor="rate-hourly" required>Hourly rate (KES)</FieldLabel><input id="rate-hourly" type="number" min="0" required value={form.hourlyRate} onChange={(e) => update('hourlyRate', e.target.value)} /></div>
          <div className="form-field"><FieldLabel htmlFor="rate-two-hours" required>Two-hour rate (KES)</FieldLabel><input id="rate-two-hours" type="number" min="0" required value={form.twoHourRate} onChange={(e) => update('twoHourRate', e.target.value)} /></div>
          <div className="form-field"><FieldLabel htmlFor="rate-overnight" required>Overnight rate (KES)</FieldLabel><input id="rate-overnight" type="number" min="0" required value={form.overnightRate} onChange={(e) => update('overnightRate', e.target.value)} /></div>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}
      <label className="check-option terms-option"><input type="checkbox" required checked={form.terms} onChange={(e) => update('terms', e.target.checked)} /><span>I confirm that I am 18 or older and the information is accurate. <span className="required-mark">*</span></span></label>
      <button className="button button-primary button-wide" type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Create escort account'}
      </button>
    </form>
  )
}

function AgencyRegistrationForm({ onCancel, onComplete }) {
  const [form, setForm] = useState({
    username: '', password: '', email: '', agencyName: '', phone: '',
    city: '', neighbourhood: '', about: '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    const usernameError = getUsernameError(form.username)
    if (usernameError) {
      setError(usernameError)
      return
    }
    setSubmitting(true)
    let accountCreated = false

    try {
      const username = sanitizeUsername(form.username)
      const { user } = await signUpRegistration(
        form.email,
        form.password,
        'agency',
        { name: sanitizeText(form.agencyName).trim(), username }
      )
      accountCreated = true

      const { data, error: insertError } = await supabase
        .from('agencies')
        .insert({
          owner_id: user.id,
          name: sanitizeText(form.agencyName).trim(),
          phone: sanitizeText(form.phone).trim(),
          city: form.city,
          description: sanitizeText(form.about).trim(),
          verification_status: 'pending',
        })
        .select('id, name, city, description, verification_status')
        .single()

      if (insertError) throw insertError
      if (!data) throw new Error('The agency application was not returned after saving.')

      setMessage('Account created and agency application submitted for review.')
      setForm((current) => ({ ...current, password: '' }))
      onComplete()
    } catch (submitError) {
      const details = getRegistrationErrorMessage(submitError)
      setError(
        accountCreated
          ? `Your account was created, but the agency application could not be saved: ${details}`
          : details
      )
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <form className="registration-form" onSubmit={submit}>
      <div className="form-heading">
        <button className="text-button" type="button" onClick={onCancel}>← Registration options</button>
        <span className="eyebrow">Agency</span>
        <h2>Register your agency</h2>
        <p>Fields marked <span className="required-mark">*</span> are required.</p>
      </div>
      <div className="form-grid">
        <div className="form-field"><FieldLabel htmlFor="agency-username" required>Username</FieldLabel><input id="agency-username" name="username" required minLength="3" pattern="[a-z0-9_]{3,30}" title="3-30 characters: lowercase letters, numbers, and underscores only" autoComplete="username" value={form.username} onChange={(e) => update('username', sanitizeUsername(e.target.value))} /><small>3-30 characters: lowercase letters, numbers, and underscores only.</small></div>
        <div className="form-field"><FieldLabel htmlFor="agency-password" required>Password</FieldLabel><PasswordField id="agency-password" required minLength="8" autoComplete="new-password" value={form.password} onChange={(e) => update('password', e.target.value)} /><small>Password is not stored or included in your profile.</small></div>
        <div className="form-field"><FieldLabel htmlFor="agency-email" required>Email</FieldLabel><input id="agency-email" type="email" required autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-name" required>Agency name</FieldLabel><input id="agency-name" required maxLength="100" value={form.agencyName} onChange={(e) => update('agencyName', sanitizeText(e.target.value))} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-phone" required>Phone</FieldLabel><input id="agency-phone" type="tel" required maxLength="24" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', sanitizeText(e.target.value))} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-city" required>City</FieldLabel><select id="agency-city" required value={form.city} onChange={(e) => setForm((current) => ({ ...current, city: e.target.value, neighbourhood: '' }))}><option value="">Choose a city</option>{CITIES.map((city) => <option key={city}>{city}</option>)}</select></div>
        <div className="form-field"><FieldLabel htmlFor="agency-neighbourhood" required>Neighbourhood</FieldLabel><select id="agency-neighbourhood" required value={form.neighbourhood} onChange={(e) => update('neighbourhood', e.target.value)}><option value="">Choose a neighbourhood</option>{neighbourhoodsFor(form.city).map((name) => <option key={name}>{name}</option>)}</select></div>
        <div className="form-field form-field-wide"><FieldLabel htmlFor="agency-about" required>About the agency</FieldLabel><textarea id="agency-about" required rows="5" maxLength="600" value={form.about} onChange={(e) => update('about', sanitizeText(e.target.value))} /></div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      <button className="button button-primary button-wide" type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Create agency account'}
      </button>
    </form>
  )
}

function NormalUserRegistrationForm({ onCancel, onComplete }) {
  const [form, setForm] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    termsAccepted: false,
    adultConfirmed: false,
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    const usernameError = getUsernameError(form.username)
    if (usernameError) {
      setError(usernameError)
      return
    }
    const name = sanitizeText(form.name).trim().replace(/\s+/g, ' ')
    if (!name) {
      setError('Enter your name to create an account.')
      return
    }

    setSubmitting(true)
    let accountCreated = false
    let profileSaveStarted = false

    try {
      let session
      const username = sanitizeUsername(form.username)
      const registration = await signUpRegistration(
        form.email.trim().toLowerCase(),
        form.password,
        'user',
        { name, username },
        true,
        false
      )
      session = registration.session
      accountCreated = true

      if (!session) {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        })

        if (loginError) throw loginError
        session = loginData.session
      }

      if (!session) {
        throw new Error('Supabase did not start a session. Check the email and password, then try logging in.')
      }

      const { error: metadataError } = await supabase.auth.updateUser({
        data: { account_type: 'user', username, name },
      })
      if (metadataError) throw metadataError

      profileSaveStarted = true
      const { data: savedProfile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: session.user.id,
          account_type: 'user',
          username,
          name,
        })
        .select('id, account_type, username, name')
        .maybeSingle()

      let verifiedProfile = savedProfile
      if (profileError) {
        const isExistingProfile =
          profileError.code === '23505' &&
          profileError.message.includes('profiles_pkey')

        if (!isExistingProfile) throw profileError

        const { data: existingProfile, error: lookupError } = await supabase
          .from('profiles')
          .select('id, account_type, username, name')
          .eq('id', session.user.id)
          .maybeSingle()

        if (lookupError) throw lookupError
        if (!existingProfile) throw profileError
        verifiedProfile = existingProfile
      }

      if (!verifiedProfile) throw new Error('The user profile was not returned after saving.')
      if (
        verifiedProfile.account_type !== 'user' ||
        verifiedProfile.name !== name ||
        verifiedProfile.username !== username
      ) {
        throw new Error('An existing profile for this account does not match the submitted account details.')
      }

      setMessage('Your account was created successfully.')
      setForm((current) => ({ ...current, password: '' }))
      onComplete()
    } catch (submitError) {
      const details = getRegistrationErrorMessage(submitError)
      setError(
        accountCreated && profileSaveStarted
          ? `Your account was created, but the profile could not be saved: ${details}`
          : accountCreated
          ? `Your account was created, but sign-in could not be completed: ${details}`
          : details
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="registration-form normal-user-form" onSubmit={submit}>
      <div className="form-heading">
        <button className="text-button" type="button" onClick={onCancel}>← Registration options</button>
        <span className="eyebrow">NORMAL USER</span>
        <h2>Create your account</h2>
        <p>All fields and confirmations are required.</p>
      </div>
      <div className="form-grid">
        <div className="form-field">
          <FieldLabel htmlFor="normal-username" required>Username</FieldLabel>
          <input id="normal-username" name="username" required minLength="3" pattern="[a-z0-9_]{3,30}" title="3-30 characters: lowercase letters, numbers, and underscores only" autoComplete="username" value={form.username} onChange={(event) => update('username', sanitizeUsername(event.target.value))} />
          <small>3-30 characters: lowercase letters, numbers, and underscores only.</small>
        </div>
        <div className="form-field">
          <FieldLabel htmlFor="normal-name" required>Name</FieldLabel>
          <input id="normal-name" name="name" required maxLength="100" autoComplete="name" value={form.name} onChange={(event) => update('name', sanitizeText(event.target.value))} />
        </div>
        <div className="form-field form-field-wide">
          <FieldLabel htmlFor="normal-email" required>Email</FieldLabel>
          <input id="normal-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} />
        </div>
        <div className="form-field form-field-wide">
          <FieldLabel htmlFor="normal-password" required>Password</FieldLabel>
          <PasswordField id="normal-password" name="password" required minLength="8" autoComplete="new-password" value={form.password} onChange={(event) => update('password', event.target.value)} />
          <small>Use at least 8 characters.</small>
        </div>
      </div>
      <div className="normal-user-confirmations">
        <label className="check-option">
          <input type="checkbox" required checked={form.termsAccepted} onChange={(event) => update('termsAccepted', event.target.checked)} />
          <span>I agree to the User Terms. <span className="required-mark">*</span></span>
        </label>
        <label className="check-option">
          <input type="checkbox" required checked={form.adultConfirmed} onChange={(event) => update('adultConfirmed', event.target.checked)} />
          <span>I confirm that I am 18 years of age or older. <span className="required-mark">*</span></span>
        </label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      <button className="button button-primary button-wide" type="submit" disabled={submitting}>
        {submitting ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  )
}

function DirectoryApp({ initialPage = 'home', theme, onToggleTheme }) {
  const navigate = useNavigate()
  const { user, profile, profileVerified, loading: authLoading } = useAuth()
  const userId = user?.id
  const accountType = ['escort', 'agency'].includes(profile?.account_type)
    ? profile.account_type
    : user?.user_metadata?.account_type ?? profile?.account_type
  const isEscortOrAgency = ['escort', 'agency'].includes(accountType)
  const [page, setPage] = useState(initialPage)
  const [registrationType, setRegistrationType] = useState('choice')
  const [approvedProfiles, setApprovedProfiles] = useState([])
  const [directoryError, setDirectoryError] = useState('')
  const [ownedProfile, setOwnedProfile] = useState(null)
  const [ownedProfileLoading, setOwnedProfileLoading] = useState(false)
  const [ownedProfileError, setOwnedProfileError] = useState('')
  const profiles = [...approvedProfiles, ...SAMPLE_PROFILES]
  const [activeProfile, setActiveProfile] = useState(null)
  const [homeFilters, setHomeFilters] = useState(EMPTY_FILTERS)
  const [allFilters, setAllFilters] = useState(EMPTY_FILTERS)
  const [homeVisibleCount, setHomeVisibleCount] = useState(6)
  const [homeFiltersOpen, setHomeFiltersOpen] = useState(false)
  const [contactMessage, setContactMessage] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    if (page !== 'home' && page !== 'all') return undefined
    let active = true

    async function loadApprovedProfiles() {
      try {
        const [escortsResult, agenciesResult] = await Promise.all([
          supabase
            .from('escort_profiles')
            .select('id, username, name, phone, age, city, neighbourhood, orientation, hobbies, smokes, bio, services, hourly_rate, two_hour_rate, overnight_rate, status')
            .eq('status', 'approved'),
          supabase
            .from('agencies')
            .select('id, name, phone, city, description, verification_status')
            .eq('verification_status', 'approved'),
        ])
        const errors = [escortsResult.error, agenciesResult.error].filter(Boolean)
        if (errors.length) {
          throw new Error(errors.map((error) => error.message).join(' '))
        }

        if (active) {
          setDirectoryError('')
          setApprovedProfiles([
            ...(escortsResult.data || []).map((record) => mapEscortProfile(record)),
            ...(agenciesResult.data || []).map((record) => mapAgencyProfile(record)),
          ])
        }
      } catch (error) {
        if (active) setDirectoryError(error.message || 'Approved profiles could not be loaded.')
      }
    }

    loadApprovedProfiles()
    return () => {
      active = false
    }
  }, [page])

  useEffect(() => {
    let active = true

    async function loadOwnedProfile() {
      if (!userId || (accountType !== 'escort' && accountType !== 'agency')) {
        setOwnedProfile(null)
        setOwnedProfileError('')
        setOwnedProfileLoading(false)
        return
      }

      setOwnedProfileLoading(true)
      setOwnedProfileError('')

      try {
        const result = accountType === 'escort'
          ? await supabase
            .from('escort_profiles')
            .select('id, username, name, phone, age, city, neighbourhood, orientation, hobbies, smokes, bio, services, hourly_rate, two_hour_rate, overnight_rate, status')
            .eq('owner_id', userId)
            .limit(1)
            .maybeSingle()
          : await supabase
            .from('agencies')
            .select('id, name, phone, city, description, verification_status')
            .eq('owner_id', userId)
            .limit(1)
            .maybeSingle()

        if (result.error) throw result.error
        if (active) {
          setOwnedProfile(result.data
            ? accountType === 'escort'
              ? mapEscortProfile(result.data, true)
              : mapAgencyProfile(result.data, true)
            : null)
        }
      } catch (error) {
        if (active) {
          setOwnedProfile(null)
          setOwnedProfileError(error.message || 'Your profile could not be loaded.')
        }
      } finally {
        if (active) setOwnedProfileLoading(false)
      }
    }

    loadOwnedProfile()
    return () => {
      active = false
    }
  }, [userId, accountType])

  const filterProfiles = (filters) => profiles.filter((profile) => {
    if (filters.city && profile.city !== filters.city) return false
    if (filters.neighbourhood && profile.neighbourhood !== filters.neighbourhood) return false
    if (filters.minAge && profile.age && profile.age < Number(filters.minAge)) return false
    if (filters.maxAge && profile.age && profile.age > Number(filters.maxAge)) return false
    return true
  })
  const homeProfiles = filterProfiles(homeFilters)
  const allProfiles = filterProfiles(allFilters)

  const goTo = (destination) => {
    setPage(destination)
    if (destination === 'register') setRegistrationType('choice')
    setActiveProfile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const finishRegistration = () => {
    setPage('home')
    navigate('/', { replace: true })
  }
  const logout = async () => {
    setLogoutError('')
    setLoggingOut(true)

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Could not log out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }
  const openProfile = (profile) => {
    if (!profile) { goTo('register'); return }
    setActiveProfile(profile)
    setPage('profile')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const homeLocations = NEIGHBOURHOODS.filter((name) => !['Westlands, Mombasa', 'Nakuru Town', 'Eldoret Town'].includes(name))
  return (
    <div className={`app-shell theme-${theme}`}>
      <header className="site-header">
        <button className="brand" type="button" onClick={() => goTo('home')} aria-label="Kazi Kwa Vijana home">
          <span className="brand-mark">K</span><span className="brand-copy"><strong>Kazi Kwa Vijana</strong><small>Adult companion directory</small></span>
        </button>
        <nav className="main-nav" aria-label="Main navigation">
          {[['home', 'Home'], ['all', 'All Profiles'], ['about', 'About'], ['services', 'Services'], ['contact', 'Contact']].map(([destination, label]) => (
            <button className={page === destination ? 'nav-link active' : 'nav-link'} type="button" key={destination} onClick={() => goTo(destination)} aria-current={page === destination ? 'page' : undefined}>{label}</button>
          ))}
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? '☼' : '☾'}
          </button>
          {!authLoading && isEscortOrAgency && (
            <button className="nav-login" type="button" onClick={() => goTo('my-profile')}>Profile</button>
          )}
          {!authLoading && profileVerified && profile?.account_type === 'admin' && (
            <button className="nav-login" type="button" onClick={() => navigate('/admin')}>Admin</button>
          )}
          {!authLoading && (user
            ? <button className="nav-login" type="button" onClick={logout} disabled={loggingOut}>{loggingOut ? 'Logging out...' : 'Log out'}</button>
            : <button className="nav-login" type="button" onClick={() => navigate('/login')}>Login</button>)}
          {!isEscortOrAgency && <button className="nav-join" type="button" onClick={() => goTo('register')}>Register</button>}
          {logoutError && <span role="alert">{logoutError}</span>}
        </nav>
      </header>

      <main>
        {page === 'home' && (
          <>
            <section className="hero-section">
              <div className="hero-copy">
                <span className="eyebrow"><span className="eyebrow-dot" /> KENYA'S COMPANION DIRECTORY</span>
                <h1>Find good company.<br /><span>Make a connection.</span></h1>
                <p>Discover adult male companion profiles across Kenya and explore by location, age, and preferences.</p>
                <div className="hero-actions"><button className="button button-primary" type="button" onClick={() => goTo('all')}>Explore profiles <span>↗</span></button><button className="button button-soft" type="button" onClick={() => goTo('register')}>Join the directory</button></div>
                <p className="hero-note">For adults 18+ only <span>·</span> Sample listings are fictional</p>
              </div>
              <div className="hero-visual" aria-hidden="true"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-card hero-card-main"><span className="hero-avatar">K</span><span><strong>Find your next connection</strong><small>Explore profiles across Kenya</small></span><span className="hero-sparkle">✦</span></div><span className="floating-pill pill-one">Thoughtful company</span><span className="floating-pill pill-two">Nairobi · Mombasa · more</span></div>
            </section>
            <section className="location-section">
              <div className="section-topline"><div><span className="eyebrow">EXPLORE BY AREA</span><h2>Choose a neighbourhood</h2></div><button className="button button-outline" type="button" onClick={() => setHomeFiltersOpen((open) => !open)}>{homeFiltersOpen ? 'Hide filters' : 'Filters'} <span>⌄</span></button></div>
              <div className="location-chips">
                <button className={!homeFilters.city && !homeFilters.neighbourhood ? 'location-chip selected' : 'location-chip'} type="button" onClick={() => setHomeFilters(EMPTY_FILTERS)}>Home</button>
                {homeLocations.map((name) => <button className={homeFilters.neighbourhood === name ? 'location-chip selected' : 'location-chip'} type="button" key={name} onClick={() => setHomeFilters((current) => ({ ...current, city: '', neighbourhood: current.neighbourhood === name ? '' : name }))}>{name}</button>)}
              </div>
              <div className="county-section">
                <h3>Popular Counties</h3>
                <div className="location-chips">
                  {POPULAR_COUNTIES.map((county) => <button className={homeFilters.city === county ? 'location-chip selected' : 'location-chip'} type="button" key={county} onClick={() => setHomeFilters({ ...EMPTY_FILTERS, city: county })}>{county}</button>)}
                </div>
              </div>
              {homeFiltersOpen && <div className="filter-panel"><FilterFields idPrefix="home-filter" filters={homeFilters} onChange={setHomeFilters} /></div>}
            </section>
            <section className="profiles-section">
              <div className="section-topline"><div><span className="eyebrow">MEET THE COMMUNITY</span><h2>Explore profiles</h2><p className="section-description">Browse approved escort and agency profiles alongside sample listings.</p></div><button className="text-button" type="button" onClick={() => goTo('all')}>View all <span>→</span></button></div>
              {directoryError && <p className="form-error" role="alert">Approved profiles could not be loaded: {directoryError}</p>}
              <ProfileList profiles={homeProfiles.slice(0, homeVisibleCount)} onOpen={openProfile} />
              {homeProfiles.length > homeVisibleCount && <div className="load-more-wrap"><button className="button button-outline" type="button" onClick={() => setHomeVisibleCount((count) => count + 6)}>Load more profiles</button></div>}
            </section>
            <section className="join-banner"><div><span className="eyebrow">YOUR PROFILE, YOUR STORY</span><h2>Ready to join the directory?</h2><p>Create a profile preview and share the details that matter to you.</p></div><button className="button button-light" type="button" onClick={() => goTo('register')}>See registration options <span>↗</span></button></section>
          </>
        )}

        {page === 'all' && (
          <section className="page-section all-page">
            <div className="page-heading"><span className="eyebrow">THE DIRECTORY</span><h1>All Profiles</h1><p>Explore approved escort and agency profiles alongside sample listings.</p></div>
            {directoryError && <p className="form-error" role="alert">Approved profiles could not be loaded: {directoryError}</p>}
            <div className="filter-panel all-filter-panel"><div className="filter-panel-heading"><div><h2>Filter profiles</h2><p>Choose an area and age range.</p></div></div><FilterFields idPrefix="all-filter" filters={allFilters} onChange={setAllFilters} onReset={() => setAllFilters(EMPTY_FILTERS)} showReset /></div>
            <ProfileList profiles={allProfiles} onOpen={openProfile} />
          </section>
        )}

        {page === 'profile' && activeProfile && <ProfileDetail profile={activeProfile} onBack={() => goTo('all')} />}

        {page === 'my-profile' && (ownedProfile
          ? <ProfileDetail profile={ownedProfile} onBack={() => goTo('home')} />
          : <section className="page-section content-page">
            <div className="page-heading">
              <span className="eyebrow">YOUR LISTING</span>
              <h1>My profile</h1>
              <p>{ownedProfileLoading
                ? 'Loading your profile...'
                : ownedProfileError
                  ? `Your profile could not be loaded: ${ownedProfileError}`
                  : 'No profile has been submitted for this account yet.'}</p>
            </div>
          </section>
        )}

        {page === 'register' && (
          <section className="page-section register-page">
            {registrationType === 'choice' && <><div className="page-heading centered-heading"><span className="eyebrow">JOIN KAZI KWA VIJANA</span><h1>Choose your registration</h1><p>Pick the account type that best describes you. Adults 18+ only.</p></div>
              <div className="registration-cards">
                <article className="registration-card"><span className="registration-icon">✦</span><span className="eyebrow">FOR INDIVIDUALS</span><h2>Independent Escort</h2><p>Create a profile that reflects your interests and the company you offer.</p><ul><li>Showcase your profile and location</li><li>List services, hobbies, and rates</li><li>Keep control of your profile details</li></ul><button className="button button-primary button-wide" type="button" onClick={() => setRegistrationType('independent')}>Register as an independent escort</button></article>
                <article className="registration-card agency-card"><span className="registration-icon">◈</span><span className="eyebrow">FOR BUSINESSES</span><h2>Agency</h2><p>Introduce your agency and the area where you are based.</p><ul><li>Share your agency information</li><li>Describe your services and approach</li><li>Connect with adults looking for company</li></ul><button className="button button-primary button-wide" type="button" onClick={() => setRegistrationType('agency')}>Register as an agency</button></article>
                <article className="registration-card normal-user-card"><span className="registration-icon">◎</span><span className="eyebrow">FOR VISITORS</span><h2>Normal User</h2><p>Create an account to take part in the Kazi Kwa Vijana community.</p><ul><li>Explore profiles across Kenya</li><li>Filter by location and age</li><li>View profile services and rates</li></ul><button className="button button-primary button-wide" type="button" onClick={() => setRegistrationType('normal-user')}>Register as a normal user</button></article>
              </div><p className="registration-footnote">All registrations are for adults 18+.</p></>}
            {registrationType === 'independent' && <IndependentRegistrationForm onCancel={() => setRegistrationType('choice')} onComplete={finishRegistration} />}
            {registrationType === 'agency' && <AgencyRegistrationForm onCancel={() => setRegistrationType('choice')} onComplete={finishRegistration} />}
            {registrationType === 'normal-user' && <NormalUserRegistrationForm onCancel={() => setRegistrationType('choice')} onComplete={finishRegistration} />}
          </section>
        )}

        {page === 'about' && (
          <section className="page-section content-page">
            <div className="page-heading"><span className="eyebrow">ABOUT US</span><h1>About Kazi Kwa Vijana</h1><p>A directory built around choice, clarity, and respectful connections.</p></div>
            <div className="content-card">
              <h2>A place to discover adult companionship</h2>
              <p>Welcome to Kazi Kwa Vijana, a directory for adult male companion profiles in Kenya. The site helps adults discover independent profiles and agencies, explore by location, and learn about the company and services each listing describes.</p>
              <p>Profiles should be accurate, respectful, and shared only by adults who choose to be listed. Sample profiles in this demo are fictional examples, not verified people.</p>
              <div className="values-grid"><div><span>01</span><h3>Choice</h3><p>Browse at your own pace and decide which profiles suit your preferences.</p></div><div><span>02</span><h3>Clarity</h3><p>Profile details are organized so visitors can understand what's offered.</p></div><div><span>03</span><h3>Respect</h3><p>We encourage clear communication, boundaries, and safe decisions.</p></div></div>
            </div>
            <section className="content-card clientele-section">
              <span className="eyebrow">WHO WE SERVE</span><h2>Who Is Our Clientele?</h2>
              <p className="clientele-intro">Kazi Kwa Vijana primarily caters to mature, independent and financially established women who appreciate male companionship and value having the freedom to choose the company they keep.</p>
              <div className="clientele-grid">
                <article className="clientele-card"><span className="clientele-number">01</span><h3>Successful Businesswomen</h3><p>Entrepreneurs, executives and professionals with demanding lifestyles who appreciate quality companionship during their free time.</p></article>
                <article className="clientele-card"><span className="clientele-number">02</span><h3>Mature and Independent Women</h3><p>Women who value independence, personal choice and the opportunity to connect with adult male companions.</p></article>
                <article className="clientele-card"><span className="clientele-number">03</span><h3>Sugar Mummies</h3><p>Women interested in meeting younger adult male companions who share their interests and expectations around companionship.</p></article>
                <article className="clientele-card"><span className="clientele-number">04</span><h3>Social and Lifestyle Enthusiasts</h3><p>Women looking for a companion for social outings, dinners, events, travel and other social occasions.</p></article>
              </div>
              <p className="clientele-note">Our platform is intended exclusively for adults aged 18 and above. We encourage respectful interactions, clear communication, mutual consent and responsible decision-making.</p>
            </section>
          </section>
        )}

        {page === 'services' && (
          <section className="page-section content-page"><div className="page-heading"><span className="eyebrow">WHAT YOU'LL FIND</span><h1>Services</h1><p>Explore companionship options shared by directory profiles.</p></div><div className="service-cards">{PUBLIC_SERVICES.map((service, index) => <article className="service-card" key={service}><span className="service-number">0{index + 1}</span><h2>{service}</h2><p>Each profile describes its own availability, preferences, and rates. Please discuss expectations respectfully before making plans.</p></article>)}</div></section>
        )}

        {page === 'contact' && (
          <section className="page-section content-page contact-page">
            <div className="page-heading"><span className="eyebrow">GET IN TOUCH</span><h1>Contact and safety</h1><p>Use this local demo form to prepare a report or question.</p></div>
            <div className="contact-layout"><div className="content-card"><h2>Stay safe</h2><p>Never pay in advance. If you notice suspicious activity, stop communication and report it to the directory administrator.</p><p>This demonstration site has no reporting backend, so this form will not transmit your message.</p></div>
              <form className="contact-form" onSubmit={(event) => { event.preventDefault(); setContactMessage('Your message is ready, but this demo has no server and did not send or save it.') }}>
                <div className="form-field"><FieldLabel htmlFor="contact-email" required>Email</FieldLabel><input id="contact-email" type="email" required /></div>
                <div className="form-field"><FieldLabel htmlFor="contact-message" required>Message</FieldLabel><textarea id="contact-message" required rows="5" maxLength="1000" onChange={(event) => { event.target.value = sanitizeText(event.target.value) }} /></div>
                {contactMessage && <p className="form-success" role="status">{contactMessage}</p>}
                <button className="button button-primary" type="submit">Prepare message</button>
              </form>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div><button className="brand footer-brand" type="button" onClick={() => goTo('home')}><span className="brand-mark">K</span><span className="brand-copy"><strong>Kazi Kwa Vijana</strong><small>Adult companion directory</small></span></button><p>Discover adult companion profiles across Kenya.</p></div>
          <div className="footer-links"><button type="button" onClick={() => goTo('about')}>About</button><button type="button" onClick={() => goTo('services')}>Services</button><button type="button" onClick={() => goTo('contact')}>Contact and safety</button><button type="button" onClick={() => goTo('register')}>Register</button></div>
        </div>
        <div className="safety-notice"><span className="safety-icon">!</span><p><strong>Safety reminder</strong> Never pay in advance. Report suspicious activity using the Contact and safety page.</p><button className="text-button" type="button" onClick={() => goTo('contact')}>Report a concern <span>→</span></button></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Kazi Kwa Vijana</span><span>Adults 18+ only · Sample listings are fictional</span></div>
      </footer>
    </div>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => (
    window.localStorage.getItem('kazi-theme') === 'light' ? 'light' : 'dark'
  ))
  useEffect(() => {
    window.localStorage.setItem('kazi-theme', theme)
  }, [theme])
  const toggleTheme = () => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage theme={theme} onToggleTheme={toggleTheme} />} />
          <Route path="/register" element={<DirectoryApp initialPage="register" theme={theme} onToggleTheme={toggleTheme} />} />

          <Route
            element={<ProtectedRoute />}
          >
            <Route
              path="/dashboard"
              element={<Dashboard theme={theme} onToggleTheme={toggleTheme} />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedTypes={['escort']} />}
          >
            <Route
              path="/escort/dashboard"
              element={<Dashboard theme={theme} onToggleTheme={toggleTheme} />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedTypes={['user']} />}
          >
            <Route
              path="/user/dashboard"
              element={<Dashboard theme={theme} onToggleTheme={toggleTheme} />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedTypes={['admin']} />}>
            <Route
              path="/admin"
              element={<AdminPage theme={theme} onToggleTheme={toggleTheme} />}
            />
          </Route>

          <Route path="*" element={<DirectoryApp theme={theme} onToggleTheme={toggleTheme} />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}