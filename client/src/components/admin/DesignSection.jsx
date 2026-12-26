import { useEffect, useState } from 'react'
import { adminApi } from '../../adminApi.js'
import { useLanguage } from '../../i18n.jsx'
import {
  CORNER_STYLES,
  HEADER_STYLES,
  LOGO_SHAPES,
  LOOKS,
  MENU_FONTS,
  MENU_LAYOUTS,
  loadMenuFont,
} from '../../menuDesign.js'
import { menuColors } from '../../menuTheme.js'
import { MainColorField, OptionalColorField } from './ColorFields.jsx'
import DesignPreview from './DesignPreview.jsx'
import ImageUpload from './ImageUpload.jsx'
import OptionButtons from './OptionButtons.jsx'

// In size order; LOGO_SIZES starts with the default instead
const SIZES_IN_ORDER = ['small', 'medium', 'large']

// A small drawing of each layout
const LAYOUT_SHAPES = {
  list: 'M2 3h13v4H2zM18 2h6v7h-6zM2 14h13v4H2zM18 13h6v7h-6zM2 25h13v4H2zM18 24h6v7h-6z',
  grid: 'M2 2h10v14H2zM14 2h10v14H14zM2 18h10v14H2zM14 18h10v14H14z',
  large: 'M2 2h22v13H2zM2 19h22v13H2z',
  classic: 'M2 4h14v3H2zM20 4h4v3h-4zM2 13h14v3H2zM20 13h4v3h-4zM2 22h14v3H2zM20 22h4v3h-4z',
}

function LayoutIcon({ layout }) {
  return <svg viewBox="0 0 26 34" fill="currentColor" aria-hidden="true"><path d={LAYOUT_SHAPES[layout]} /></svg>
}

// How the menu looks: logo, colours, layout, font... with a live preview beside it.
// onChange({ theme }) changes the business, onDesignChange({ layout }) its design.
function DesignSection({ form, onChange, onDesignChange }) {
  const { t } = useLanguage()
  const [screen, setScreen] = useState('phone')
  const { design, theme } = form

  // each font button is written in its own font
  useEffect(() => MENU_FONTS.forEach(loadMenuFont), [])

  // the buttons for one design field, with their text from translations.js
  function choice(field, values, extra = () => ({})) {
    const label = t(`design.${field}`)
    return (
      <div>
        <span className="field-label">{label}</span>
        <OptionButtons
          label={label}
          value={design[field]}
          onChange={(value) => onDesignChange({ [field]: value })}
          options={values.map((value) => ({ value, label: t(`design.${field}.${value}`), ...extra(value) }))}
        />
      </div>
    )
  }

  const showsCover = design.header === 'cover'

  // a new photo is shown at once; removing the one that is shown brings back the solid colour
  function changeCover(cover) {
    if (cover) onDesignChange({ cover, header: 'cover' })
    else onDesignChange(showsCover ? { cover, header: 'solid' } : { cover })
  }

  let coverHint = ''
  if (!design.cover) coverHint = showsCover ? 'design.coverHint' : 'design.coverAdd'
  else if (!showsCover) coverHint = 'design.coverHidden'

  function applyLook(look) {
    onChange({ theme: look.theme })
    onDesignChange(look.design)
  }

  return (
    <section className="card form-section">
      <h2>{t('design.title')}</h2>

      <div className={`design-layout ${screen}`}>
        <div className="design-controls">
          <div>
            <span className="field-label">{t('design.looks')}</span>
            <div className="option-buttons">
              {LOOKS.map((look) => (
                <button type="button" key={look.id} onClick={() => applyLook(look)}>{t(`design.looks.${look.id}`)}</button>
              ))}
            </div>
          </div>

          {choice('layout', MENU_LAYOUTS, (layout) => ({ icon: <LayoutIcon layout={layout} /> }))}

          {choice('header', HEADER_STYLES)}
          <div className="design-cover">
            <span className="field-label">{t('design.cover')}</span>
            <ImageUpload value={design.cover} onChange={changeCover} upload={adminApi.uploadImage} maxSide={1920} />
            {coverHint && <p className="muted">{t(coverHint)}</p>}
          </div>

          <div>
            <span className="field-label">{t('design.font')}</span>
            <OptionButtons
              label={t('design.font')}
              value={design.font}
              onChange={(font) => onDesignChange({ font })}
              options={MENU_FONTS.map((font) => ({ value: font, label: `${font} · قهوة`, style: { fontFamily: `'${font}'` } }))}
            />
          </div>

          <MainColorField value={theme} onChange={(color) => onChange({ theme: color })} />
          <OptionalColorField
            label={t('design.accent')}
            emptyLabel={t('design.accentEmpty')}
            value={design.accent}
            automatic={theme}
            onChange={(accent) => onDesignChange({ accent })}
          />
          <OptionalColorField
            label={t('design.background')}
            emptyLabel={t('design.backgroundEmpty')}
            value={design.background}
            automatic={menuColors({ theme }).page}
            onChange={(background) => onDesignChange({ background })}
          />

          <div>
            <span className="field-label">{t('form.logo')}</span>
            <ImageUpload value={form.logo} onChange={(logo) => onChange({ logo })} upload={adminApi.uploadImage} canRemove={false} />
          </div>
          {choice('logoShape', LOGO_SHAPES)}
          {choice('logoSize', SIZES_IN_ORDER)}

          {choice('corners', CORNER_STYLES)}
        </div>

        <DesignPreview form={form} screen={screen} onScreenChange={setScreen} />
      </div>
    </section>
  )
}

export default DesignSection
