import { useState } from 'react'
import { getConfig, saveConfig } from '../lib/stravaAuth'
import { idbClear } from '../lib/idb'
import { getCartoKey, saveCartoKey } from '../lib/cartoKey'
import { Tooltip } from './Tooltip'

interface Props {
  onClose?: () => void
  onSave?: () => void
}

export function Settings({ onClose, onSave }: Props) {
  const cfg = getConfig()
  const [clientId, setClientId] = useState(cfg.clientId)
  const [clientSecret, setClientSecret] = useState(cfg.clientSecret)
  const [cartoKey, setCartoKey] = useState(getCartoKey)
  const [saved, setSaved] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [cleared, setCleared] = useState(false)

  function handleSave() {
    saveConfig({ clientId: clientId.trim(), clientSecret: clientSecret.trim() })
    saveCartoKey(cartoKey.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    onSave?.()
  }

  async function handleClearCache() {
    setClearing(true)
    await Promise.all([
      idbClear('activities'),  // clears both :ids and individual :id entries
      idbClear('streams'),
      idbClear('geocode'),
      idbClear('boundary'),
    ])
    setClearing(false)
    setCleared(true)
    setTimeout(() => setCleared(false), 2000)
  }

  const isSetup = !cfg.clientId || !cfg.clientSecret

  return (
    <div className="settings-overlay" onClick={e => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className="settings-panel">
        <div className="settings-header">
          <h2>{isSetup ? 'Setup' : 'Settings'}</h2>
          {!isSetup && onClose && (
            <Tooltip title="Close settings" description="Return to the map without saving changes." placement="left">
              <button className="settings-close" onClick={onClose} aria-label="Close">✕</button>
            </Tooltip>
          )}
        </div>

        <p className="settings-hint">
          Create a Strava API application at{' '}
          <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener noreferrer">
            strava.com/settings/api
          </a>{' '}
          and set the <strong>Authorization Callback Domain</strong> to{' '}
          <code>{window.location.hostname}</code>.
        </p>

        <label className="settings-label">
          Client ID
          <input
            className="settings-input"
            type="text"
            value={clientId}
            onChange={e => setClientId(e.target.value)}
            placeholder="12345"
            autoComplete="off"
          />
        </label>

        <label className="settings-label">
          Client Secret
          <input
            className="settings-input"
            type="password"
            value={clientSecret}
            onChange={e => setClientSecret(e.target.value)}
            placeholder="••••••••••••••••••••••••"
            autoComplete="off"
          />
        </label>

        <label className="settings-label">
          Carto Basemap API Key <span className="settings-optional">(optional)</span>
          <input
            className="settings-input"
            type="password"
            value={cartoKey}
            onChange={e => setCartoKey(e.target.value)}
            placeholder="Carto API key"
            autoComplete="off"
          />
        </label>

        <p className="settings-security-note">
          Credentials and API keys are stored in your browser's localStorage. Strava credentials are
          never sent anywhere except directly to Strava's OAuth endpoint; the Carto key is only used
          to load basemap tiles.
        </p>

        <div className="settings-actions">
          <Tooltip
            title="Save settings"
            description="Store these credentials in this browser's local storage."
            placement="top"
          >
            <button
              className="settings-btn settings-btn-primary"
              onClick={handleSave}
              disabled={!clientId.trim() || !clientSecret.trim()}
            >
              {saved ? 'Saved!' : 'Save'}
            </button>
          </Tooltip>
        </div>

        {!isSetup && (
          <div className="settings-section">
            <h3>Cache</h3>
            <p>Clear all locally cached activities, geocodes, and city boundaries.</p>
            <Tooltip
              title="Clear cache"
              description="Delete locally cached activities, streams, geocodes, and city borders. Your Strava account is unchanged."
              placement="top"
            >
              <button
                className="settings-btn settings-btn-danger"
                onClick={handleClearCache}
                disabled={clearing}
              >
                {clearing ? 'Clearing…' : cleared ? 'Cleared!' : 'Clear cache'}
              </button>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  )
}
