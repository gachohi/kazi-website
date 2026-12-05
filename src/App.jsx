import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'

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

function sanitizeText(value) {
  return value.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001F\u007F]/g, '')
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
  return (
    <a
      className="profile-card"
      href={`#profile-${profile.id}`}
      aria-label={`View profile for ${profile.username}, age ${profile.age}`}
      onClick={(event) => { event.preventDefault(); onOpen(profile) }}
    >
      <div className={`portrait portrait-${profile.id.length % 5}`} aria-hidden="true">
        <span>{profile.username.slice(0, 2).toUpperCase()}</span><span className="portrait-mark">18+</span>
      </div>
      <div className="profile-card-content">
        <div className="profile-title-row">
          <h3>@{profile.username}</h3>
          <span className="sample-badge">{profile.isPreview ? 'Preview' : 'Sample'}</span>
        </div>
        <p className="profile-location">{profile.neighbourhood}, {profile.city} <span>·</span> {profile.age}</p>
        <p className="profile-bio">{profile.bio}</p>
        <div className="card-services">
          <span className="card-services-label">Chosen services</span>
          <div className="card-tags">{profile.services.map((service) => <span className="tag" key={service}>{service}</span>)}</div>
        </div>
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

function IndependentRegistrationForm({ onPreview, onCancel }) {
  const [form, setForm] = useState({
    username: '', password: '', email: '', phone: '', birthDate: '',
    city: '', neighbourhood: '', orientation: '', hobbies: '', smokes: '',
    bio: '', services: [], hourlyRate: '', twoHourRate: '', overnightRate: '', terms: false,
  })
  const [error, setError] = useState('')
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const toggleService = (service) => setForm((current) => ({
    ...current,
    services: current.services.includes(service)
      ? current.services.filter((item) => item !== service)
      : [...current.services, service],
  }))

  const submit = (event) => {
    event.preventDefault()
    const age = getAge(form.birthDate)
    if (age < 18) { setError('You must be at least 18 years old to register.'); return }
    if (!form.services.length) { setError('Choose at least one service.'); return }
    const clean = Object.fromEntries(Object.entries(form).map(([key, value]) => [
      key, typeof value === 'string' ? sanitizeText(value).trim() : value,
    ]))
    onPreview({
      id: `preview-${Date.now()}`,
      username: clean.username,
      age,
      city: clean.city,
      neighbourhood: clean.neighbourhood,
      bio: clean.bio,
      orientation: clean.orientation,
      hobbies: clean.hobbies,
      smokes: clean.smokes === 'Yes',
      services: clean.services,
      rates: { hourly: clean.hourlyRate, twoHours: clean.twoHourRate, overnight: clean.overnightRate },
      isPreview: true,
    })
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
          <div className="form-field"><FieldLabel htmlFor="escort-username" required>Username</FieldLabel><input id="escort-username" required maxLength="32" autoComplete="username" value={form.username} onChange={(e) => update('username', sanitizeText(e.target.value))} /></div>
          <div className="form-field"><FieldLabel htmlFor="escort-password" required>Password</FieldLabel><input id="escort-password" type="password" required minLength="8" autoComplete="new-password" value={form.password} onChange={(e) => update('password', e.target.value)} /><small>At least 8 characters. Passwords are never added to your profile.</small></div>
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
          <div className="form-field form-field-wide"><FieldLabel htmlFor="escort-hobbies" required>Hobbies and interests</FieldLabel><input id="escort-hobbies" required maxLength="160" value={form.hobbies} onChange={(e) => update('hobbies', sanitizeText(e.target.value))} /></div>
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
      <label className="check-option terms-option"><input type="checkbox" required checked={form.terms} onChange={(e) => update('terms', e.target.checked)} /><span>I confirm that I am 18 or older and the information is accurate. <span className="required-mark">*</span></span></label>
      <div className="local-only-note">This local demo does not send or save your information. Submitting creates a temporary profile preview only.</div>
      <button className="button button-primary button-wide" type="submit">Preview my profile</button>
    </form>
  )
}

function AgencyRegistrationForm({ onCancel }) {
  const [form, setForm] = useState({
    username: '', password: '', email: '', agencyName: '', phone: '',
    city: '', neighbourhood: '', about: '',
  })
  const [message, setMessage] = useState('')
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    setMessage('The form is valid, but no server is configured. Nothing was sent or saved.')
    setForm((current) => ({ ...current, password: '' }))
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
        <div className="form-field"><FieldLabel htmlFor="agency-username" required>Username</FieldLabel><input id="agency-username" required maxLength="32" autoComplete="username" value={form.username} onChange={(e) => update('username', sanitizeText(e.target.value))} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-password" required>Password</FieldLabel><input id="agency-password" type="password" required minLength="8" autoComplete="new-password" value={form.password} onChange={(e) => update('password', e.target.value)} /><small>Password is not stored or included in your profile.</small></div>
        <div className="form-field"><FieldLabel htmlFor="agency-email" required>Email</FieldLabel><input id="agency-email" type="email" required autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-name" required>Agency name</FieldLabel><input id="agency-name" required maxLength="100" value={form.agencyName} onChange={(e) => update('agencyName', sanitizeText(e.target.value))} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-phone" required>Phone</FieldLabel><input id="agency-phone" type="tel" required maxLength="24" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', sanitizeText(e.target.value))} /></div>
        <div className="form-field"><FieldLabel htmlFor="agency-city" required>City</FieldLabel><select id="agency-city" required value={form.city} onChange={(e) => setForm((current) => ({ ...current, city: e.target.value, neighbourhood: '' }))}><option value="">Choose a city</option>{CITIES.map((city) => <option key={city}>{city}</option>)}</select></div>
        <div className="form-field"><FieldLabel htmlFor="agency-neighbourhood" required>Neighbourhood</FieldLabel><select id="agency-neighbourhood" required value={form.neighbourhood} onChange={(e) => update('neighbourhood', e.target.value)}><option value="">Choose a neighbourhood</option>{neighbourhoodsFor(form.city).map((name) => <option key={name}>{name}</option>)}</select></div>
        <div className="form-field form-field-wide"><FieldLabel htmlFor="agency-about" required>About the agency</FieldLabel><textarea id="agency-about" required rows="5" maxLength="600" value={form.about} onChange={(e) => update('about', sanitizeText(e.target.value))} /></div>
      </div>
      {message && <p className="form-success" role="status">{message}</p>}
      <div className="local-only-note">This local demo does not send or save registration details.</div>
      <button className="button button-primary button-wide" type="submit">Validate registration</button>
    </form>
  )
}

function NormalUserRegistrationForm({ onCancel }) {
  const [form, setForm] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    termsAccepted: false,
    adultConfirmed: false,
  })
  const [message, setMessage] = useState('')
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const submit = (event) => {
    event.preventDefault()
    setMessage('The form is complete, but account creation is not connected here. Your details were not sent or saved.')
    setForm((current) => ({ ...current, password: '' }))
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
          <input id="normal-username" name="username" required maxLength="32" autoComplete="username" value={form.username} onChange={(event) => update('username', sanitizeText(event.target.value))} />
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
          <input id="normal-password" name="password" type="password" required minLength="8" autoComplete="new-password" value={form.password} onChange={(event) => update('password', event.target.value)} />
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
      {message && <p className="local-only-note" role="status">{message}</p>}
      <button className="button button-primary button-wide" type="submit">Create account</button>
    </form>
  )
}

function DirectoryApp() {
  const [page, setPage] = useState('home')
  const [registrationType, setRegistrationType] = useState('choice')
  const [profiles, setProfiles] = useState(SAMPLE_PROFILES)
  const [activeProfile, setActiveProfile] = useState(null)
  const [homeFilters, setHomeFilters] = useState(EMPTY_FILTERS)
  const [allFilters, setAllFilters] = useState(EMPTY_FILTERS)
  const [homeVisibleCount, setHomeVisibleCount] = useState(6)
  const [homeFiltersOpen, setHomeFiltersOpen] = useState(false)
  const [contactMessage, setContactMessage] = useState('')

  const filterProfiles = (filters) => profiles.filter((profile) => {
    if (filters.city && profile.city !== filters.city) return false
    if (filters.neighbourhood && profile.neighbourhood !== filters.neighbourhood) return false
    if (filters.minAge && profile.age < Number(filters.minAge)) return false
    if (filters.maxAge && profile.age > Number(filters.maxAge)) return false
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
  const openProfile = (profile) => {
    if (!profile) { goTo('register'); return }
    setActiveProfile(profile)
    setPage('profile')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const openPreview = (profile) => {
    setProfiles((current) => [profile, ...current])
    setActiveProfile(profile)
    setPage('profile')
    setRegistrationType('choice')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const homeLocations = NEIGHBOURHOODS.filter((name) => !['Westlands, Mombasa', 'Nakuru Town', 'Eldoret Town'].includes(name))

  return (
    <div className="app-shell theme-dark">
      <header className="site-header">
        <button className="brand" type="button" onClick={() => goTo('home')} aria-label="Kazi Kwa Vijana home">
          <span className="brand-mark">K</span><span className="brand-copy"><strong>Kazi Kwa Vijana</strong><small>Adult companion directory</small></span>
        </button>
        <nav className="main-nav" aria-label="Main navigation">
          {[['home', 'Home'], ['all', 'All Escorts'], ['about', 'About'], ['services', 'Services'], ['contact', 'Contact']].map(([destination, label]) => (
            <button className={page === destination ? 'nav-link active' : 'nav-link'} type="button" key={destination} onClick={() => goTo(destination)} aria-current={page === destination ? 'page' : undefined}>{label}</button>
          ))}
          <button className={page === 'login' ? 'nav-login active' : 'nav-login'} type="button" onClick={() => goTo('login')} aria-current={page === 'login' ? 'page' : undefined}>Login</button>
          <button className="nav-join" type="button" onClick={() => goTo('register')}>Register</button>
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
                <p className="hero-note">For adults 18+ only <span>·</span> Profiles are sample listings</p>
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
              <div className="section-topline"><div><span className="eyebrow">MEET THE COMMUNITY</span><h2>Explore profiles</h2><p className="section-description">Browse sample adult profiles and find the right kind of company.</p></div><button className="text-button" type="button" onClick={() => goTo('all')}>View all <span>→</span></button></div>
              <ProfileList profiles={homeProfiles.slice(0, homeVisibleCount)} onOpen={openProfile} />
              {homeProfiles.length > homeVisibleCount && <div className="load-more-wrap"><button className="button button-outline" type="button" onClick={() => setHomeVisibleCount((count) => count + 6)}>Load more profiles</button></div>}
            </section>
            <section className="join-banner"><div><span className="eyebrow">YOUR PROFILE, YOUR STORY</span><h2>Ready to join the directory?</h2><p>Create a profile preview and share the details that matter to you.</p></div><button className="button button-light" type="button" onClick={() => goTo('register')}>See registration options <span>↗</span></button></section>
          </>
        )}

        {page === 'all' && (
          <section className="page-section all-page">
            <div className="page-heading"><span className="eyebrow">THE DIRECTORY</span><h1>All Escorts</h1><p>Explore sample adult companion profiles across Kenya.</p></div>
            <div className="filter-panel all-filter-panel"><div className="filter-panel-heading"><div><h2>Filter profiles</h2><p>Choose an area and age range.</p></div></div><FilterFields idPrefix="all-filter" filters={allFilters} onChange={setAllFilters} onReset={() => setAllFilters(EMPTY_FILTERS)} showReset /></div>
            <ProfileList profiles={allProfiles} onOpen={openProfile} />
          </section>
        )}

        {page === 'profile' && activeProfile && (
          <section className="page-section profile-detail">
            <button className="text-button back-link" type="button" onClick={() => goTo('all')}>← Back to profiles</button>
            {activeProfile.isPreview && <div className="preview-notice">Temporary preview only. This profile has not been published or saved.</div>}
            <div className="detail-layout">
              <div className={`detail-portrait portrait-${activeProfile.id.length % 5}`} aria-hidden="true"><span>{activeProfile.username.slice(0, 2).toUpperCase()}</span><span className="portrait-mark">18+</span></div>
              <div className="detail-copy">
                <div className="detail-title-row"><span className="eyebrow">{activeProfile.isPreview ? 'PROFILE PREVIEW' : 'SAMPLE PROFILE'}</span><span className="sample-badge">{activeProfile.isPreview ? 'Preview' : 'Sample'}</span></div>
                <h1>@{activeProfile.username}</h1>
                <p className="profile-location detail-location">{activeProfile.city}, {activeProfile.neighbourhood} <span>·</span> {activeProfile.age} years</p>
                <p className="detail-bio">{activeProfile.bio}</p>
                <div className="detail-facts"><div><span>Sexual orientation</span><strong>{activeProfile.orientation || 'Not specified'}</strong></div><div><span>Smoking</span><strong>{activeProfile.smokes ? 'Yes' : 'No'}</strong></div><div><span>Hobbies</span><strong>{activeProfile.hobbies || 'Not specified'}</strong></div></div>
                <h2>Chosen services</h2><div className="detail-services">{activeProfile.services.map((service) => <span className="tag" key={service}>{service}</span>)}</div>
                <h2>Rates</h2><div className="rates-list">{[['Hourly', activeProfile.rates.hourly], ['Two hours', activeProfile.rates.twoHours], ['Overnight', activeProfile.rates.overnight]].map(([label, rate]) => <div key={label}><span>{label}</span><strong>{rate ? `KES ${Number(rate).toLocaleString()}` : 'Contact for details'}</strong></div>)}</div>
              </div>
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
              </div><p className="registration-footnote">All registrations are for adults 18+. Normal-user account creation is not connected to this form yet.</p></>}
            {registrationType === 'independent' && <IndependentRegistrationForm onPreview={openPreview} onCancel={() => setRegistrationType('choice')} />}
            {registrationType === 'agency' && <AgencyRegistrationForm onCancel={() => setRegistrationType('choice')} />}
            {registrationType === 'normal-user' && <NormalUserRegistrationForm onCancel={() => setRegistrationType('choice')} />}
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

        {page === 'login' && <AuthPage />}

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
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />

          <Route
            element={<ProtectedRoute />}
          >
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedTypes={['escort']} />}
          >
            <Route
              path="/escort/dashboard"
              element={<Dashboard />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedTypes={['user']} />}
          >
            <Route
              path="/user/dashboard"
              element={<Dashboard />}
            />
          </Route>

          <Route path="*" element={<DirectoryApp />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}