import { useEffect, useId, useState, useSyncExternalStore } from 'react'
import { Button, IconChevronDownOutlineRegular, Input, Menu, Switch } from '@deepseek-ai/dsh-client-ui-primitives'
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import type { PropsLocale, InjectFace, HostObservable } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { SpeechSelectionPatch } from '@deepseek-ai/dsh-experimental-speech-to-text/types'
import type { SpeechReadiness } from './readiness.ts'
import type { Preferences } from './preferences.ts'
import { NS } from './locales.ts'
import { Models } from './Models.tsx'
import type { LocalModel } from './preferences.ts'
import css from './VoiceInput.module.css'

interface PlaybackModel { id: string; name: string }

async function listPlaybackModels(signal: AbortSignal): Promise<PlaybackModel[]> {
  const response = await fetch('/rabiroute/speech', { signal, cache: 'no-store' })
  if (!response.ok) throw new Error('Speech catalog unavailable')
  const result: { ok?: unknown; models?: unknown } = await response.json()
  if (result?.ok !== true || !Array.isArray(result.models)) throw new Error('Invalid speech catalog')
  return result.models.filter((model): model is PlaybackModel => typeof model?.id === 'string' && typeof model.name === 'string')
}

/** Plugin controls remain available when the input replacement is withdrawn. */
export interface SettingsInjected {
  form: ConfigForm<Preferences>
  openRecognition: () => void
  configure: (patch: SpeechSelectionPatch) => Promise<void>
  hooks: { speechReadiness: HostObservable<SpeechReadiness> }
}

export function Settings({ form, openRecognition, configure, useSpeechReadiness, t, close }: InjectFace<SettingsInjected> & PropsLocale<typeof NS> & { close?: () => void }) {
  const readiness = useSpeechReadiness(value => value), catalog = readiness.catalog
  const snapshot = useSyncExternalStore(form.subscribe, form.getSnapshot)
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const [pending, setPending] = useState<Partial<Preferences>>({})
  const [modelMenuOpen, setModelMenuOpen] = useState(false)
  const [catalogAttempt, setCatalogAttempt] = useState(0)
  const [playbackCatalog, setPlaybackCatalog] = useState<{ models: PlaybackModel[]; failed: boolean }>()
  const autoReadHelpId = useId()
  const value = snapshot.value
  const writable = snapshot.status === 'ready' && snapshot.writable && !!value && !busy
  const save = async (field: keyof Preferences, next: boolean | number | string | LocalModel[]) => {
    setBusy(true); setError(''); setPending({ [field]: next })
    try { if (!await form.set(field, next)) { setError(t('saveRefused')); return false }; return true }
    catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)); return false }
    finally { setBusy(false); setPending({}) }
  }
  useEffect(() => {
    const request = new AbortController()
    setPlaybackCatalog(undefined)
    void listPlaybackModels(request.signal).then(models => {
      if (!request.signal.aborted) setPlaybackCatalog({ models, failed: false })
    }, () => {
      if (!request.signal.aborted) setPlaybackCatalog({ models: [], failed: true })
    })
    return () => { request.abort() }
  }, [catalogAttempt])
  const playbackModel = pending.playbackModel ?? value?.playbackModel ?? ''
  const playbackModels = playbackCatalog?.models ?? []
  const selectedModel = playbackModels.find(model => model.id === playbackModel)
  const select = async (id: string) => {
    const provider = catalog?.providers.find(row => row.id === id)
    if (!provider || !catalog) return
    setBusy(true); setError('')
    try { await configure({ providerId: provider.id, language: provider.languages.includes(catalog.selection.language) ? catalog.selection.language : provider.languages[0]! }) }
    catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)) }
    finally { setBusy(false) }
  }
  return <div className={css.preferences} data-speech-enhancement-settings>
    <div className={css.playbackSettings}>
      <div className={css.playbackRow}>
        <span>{t('autoRead')}</span>
        <Switch label={t('autoRead')} describedBy={autoReadHelpId} checked={pending.autoRead ?? value?.autoRead ?? false}
          disabled={!writable} onChange={checked => { void save('autoRead', checked) }} />
      </div>
      <p id={autoReadHelpId}>{t('autoReadHelp')}</p>
      <div className={css.playbackRow}>
        <span>{t('playbackModel')}</span>
        <Menu align="end" open={modelMenuOpen && writable} selectedId={playbackModel ? `model:${playbackModel}` : 'default'} onClose={() => { setModelMenuOpen(false) }}
          items={[{ id: 'default', label: t('playbackDefault') }, ...playbackModels.map(model => ({ id: `model:${model.id}`, label: model.name }))]}
          onSelect={id => {
            setModelMenuOpen(false)
            const next = id === 'default' ? '' : id.slice('model:'.length)
            if (next !== playbackModel) void save('playbackModel', next)
          }}
          anchor={<Button variant="outline" size="sm" disabled={!writable} aria-haspopup="menu" aria-expanded={modelMenuOpen && writable}
            aria-label={t('playbackModel')} onClick={() => { setModelMenuOpen(open => !open) }}>
            <span className={css.playbackModelLabel}>{selectedModel?.name ?? (playbackModel || t('playbackDefault'))}</span>
            <IconChevronDownOutlineRegular size={14} />
          </Button>} />
      </div>
      {playbackCatalog === undefined && <p role="status">{t('playbackModelsLoading')}</p>}
      {playbackCatalog?.failed && <div className={css.playbackRow}>
        <p role="status">{t('playbackModelsFailed')}</p>
        <Button variant="ghost" size="sm" onClick={() => { setCatalogAttempt(attempt => attempt + 1) }}>{t('playbackModelsRetry')}</Button>
      </div>}
      {playbackCatalog && !playbackCatalog.failed && playbackModel && !selectedModel && <p role="status">{t('playbackModelUnavailable')}</p>}
    </div>
    <p>{t('enhancementHelp')}</p>
    {(['enhancedInput', 'silenceDetection', 'autoSend'] as const).map(field => <label key={field}>
      <input type="checkbox" checked={pending[field] ?? value?.[field] ?? false} disabled={!writable} onChange={event => { void save(field, event.target.checked) }} />{t(field)}
    </label>)}
    <label>{t('silenceThreshold')}<Input type="number" aria-label={t('silenceThreshold')} min={0.001} max={1} step={0.001}
      key={`threshold:${value?.silenceThreshold}`} defaultValue={value?.silenceThreshold} disabled={!writable}
      onBlur={event => { const next = Number(event.target.value); if (next !== value?.silenceThreshold) void save('silenceThreshold', next) }} /></label>
    <label>{t('silenceDuration')}<Input type="number" aria-label={t('silenceDuration')} min={200} max={10000} step={100}
      key={`duration:${value?.silenceDurationMs}`} defaultValue={value?.silenceDurationMs} disabled={!writable}
      onBlur={event => { const next = Number(event.target.value); if (next !== value?.silenceDurationMs) void save('silenceDurationMs', next) }} /></label>
    <Models models={pending.models ?? value?.models ?? []} writable={writable} save={models => save('models', models)} t={t} />
    <label>{t('provider')}<select aria-label={t('provider')} disabled={busy || !readiness.connected || !catalog}
      value={catalog?.providers.some(row => row.id === catalog.selection.providerId) ? catalog.selection.providerId : ''}
      onChange={event => { void select(event.target.value) }}>
      <option value="" disabled>{t('chooseProvider')}</option>
      {catalog?.providers.map(provider => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
    </select></label>
    <Button variant="outline" onClick={() => { close?.(); openRecognition() }}>{t('recognitionSettings')}</Button>
    {error && <p role="alert">{error}</p>}
  </div>
}
