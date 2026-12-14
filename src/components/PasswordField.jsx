import { useState } from 'react'

export default function PasswordField(inputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-field-input">
      <input
        {...inputProps}
        type={visible ? 'text' : 'password'}
      />
      <button
        className="password-visibility-toggle"
        type="button"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        aria-controls={inputProps.id}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
