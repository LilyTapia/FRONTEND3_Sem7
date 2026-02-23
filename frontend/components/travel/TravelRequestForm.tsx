import type { FormEventHandler } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import type { TravelFormValues } from './types'
import { statusOptions, suggestedClientNames, tripTypes } from './types'
import { useTranslation } from '../../i18n/useAppTranslation'

type TravelRequestFormProps = {
  register: UseFormRegister<TravelFormValues>
  errors: FieldErrors<TravelFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isSubmitting: boolean
  successMessage: string
  serverMessage: string
}

export default function TravelRequestForm({
  register,
  errors,
  onSubmit,
  isSubmitting,
  successMessage,
  serverMessage,
}: TravelRequestFormProps) {
  const { t } = useTranslation()

  return (
    <div className="card register-card">
      <p className="eyebrow">{t('travel.form.eyebrow')}</p>
      <h2>{t('travel.form.title')}</h2>
      <p className="subtitle">{t('travel.form.subtitle')}</p>

      {successMessage && <div className="info-pill success">{successMessage}</div>}
      {serverMessage && <div className="alert error">{serverMessage}</div>}

      <form className="form travel-form" onSubmit={onSubmit}>
        <div className="two-cols">
          <label className={`input-group ${errors.clientName ? 'has-error' : ''}`}>
            {t('travel.form.clientName')}
            <input
              type="search"
              list="client-name-options"
              {...register('clientName')}
              placeholder={t('travel.form.clientNamePlaceholder')}
              autoComplete="name"
            />
            <datalist id="client-name-options">
              {suggestedClientNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {errors.clientName && (
              <p className="alert error">{errors.clientName.message}</p>
            )}
          </label>

          <label className={`input-group ${errors.clientEmail ? 'has-error' : ''}`}>
            {t('travel.form.clientEmail')}
            <input
              type="email"
              {...register('clientEmail')}
              placeholder={t('travel.form.clientEmailPlaceholder')}
              autoComplete="email"
            />
            {errors.clientEmail && (
              <p className="alert error">{errors.clientEmail.message}</p>
            )}
          </label>
        </div>

        <div className="two-cols">
          <label className={`input-group ${errors.clientId ? 'has-error' : ''}`}>
            {t('travel.form.clientId')}
            <input
              type="text"
              {...register('clientId')}
              placeholder={t('travel.form.clientIdPlaceholder')}
              autoComplete="off"
            />
            {errors.clientId && <p className="alert error">{errors.clientId.message}</p>}
          </label>

          <label className={`input-group ${errors.tripType ? 'has-error' : ''}`}>
            {t('travel.form.tripType')}
            <select {...register('tripType')}>
              {tripTypes.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="two-cols">
          <label className={`input-group ${errors.origin ? 'has-error' : ''}`}>
            {t('travel.form.origin')}
            <input
              type="text"
              {...register('origin')}
              placeholder={t('travel.form.cityCountryPlaceholder')}
            />
            {errors.origin && <p className="alert error">{errors.origin.message}</p>}
          </label>

          <label className={`input-group ${errors.destination ? 'has-error' : ''}`}>
            {t('travel.form.destination')}
            <input
              type="text"
              {...register('destination')}
              placeholder={t('travel.form.cityCountryPlaceholder')}
            />
            {errors.destination && (
              <p className="alert error">{errors.destination.message}</p>
            )}
          </label>
        </div>

        <div className="two-cols">
          <label className={`input-group ${errors.departureAt ? 'has-error' : ''}`}>
            {t('travel.form.departureAt')}
            <input type="datetime-local" {...register('departureAt')} />
            {errors.departureAt && (
              <p className="alert error">{errors.departureAt.message}</p>
            )}
          </label>

          <label className={`input-group ${errors.returnAt ? 'has-error' : ''}`}>
            {t('travel.form.returnAt')}
            <input type="datetime-local" {...register('returnAt')} />
            {errors.returnAt && <p className="alert error">{errors.returnAt.message}</p>}
          </label>
        </div>

        <label className="input-group">
          {t('travel.form.notes')}
          <textarea
            rows={3}
            {...register('notes')}
            placeholder={t('travel.form.notesPlaceholder')}
          />
          {errors.notes && <p className="alert error">{errors.notes.message}</p>}
        </label>

        <div className="status-group">
          <p>{t('travel.form.status')}</p>
          <div className="chip-row">
            {statusOptions.map((option) => (
              <label key={option.value} className="chip">
                <input
                  type="radio"
                  value={option.value}
                  {...register('status')}
                  defaultChecked={option.value === 'pendiente'}
                />
                {t(option.labelKey)}
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? t('travel.form.submitting') : t('travel.form.submit')}
        </button>
      </form>
    </div>
  )
}
