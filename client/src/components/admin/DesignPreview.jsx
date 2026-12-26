import { useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { LanguageOverride, useLanguage } from '../../i18n.jsx'
import { ThemeOverride, useTheme } from '../../theme.jsx'
import MenuView from '../menu/MenuView.jsx'
import OptionButtons from './OptionButtons.jsx'
import { previewBusiness } from './previewBusiness.js'

// The real size of each screen; the preview is drawn smaller to fit
const SCREENS = {
  phone: { width: 390, height: 760 },
  laptop: { width: 1280, height: 800 },
}

// How much a screen must shrink to fit the space there is
function useScale(ref, width) {
  const [scale, setScale] = useState(0)

  useLayoutEffect(() => {
    const element = ref.current
    const measure = () => setScale(Math.min(element.clientWidth / width, 1))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, width])

  return scale
}

// The real menu, made from what is in the form right now.
// Its screen size, language and light/dark mode are only for the preview.
function DesignPreview({ form, screen, onScreenChange }) {
  const { t, lang: siteLang } = useLanguage()
  const { theme: siteTheme } = useTheme()
  const [lang, setLang] = useState(siteLang)
  const [theme, setTheme] = useState(siteTheme)
  const stageRef = useRef(null)
  const { width, height } = SCREENS[screen]
  const scale = useScale(stageRef, width)

  // typing in the form comes first; the preview follows a moment later
  const lateForm = useDeferredValue(form)
  const placeholder = t('form.name')
  const { business, isSample } = useMemo(() => previewBusiness(lateForm, placeholder), [lateForm, placeholder])

  return (
    <div className={`design-preview ${screen}`}>
      <div className="design-preview-switches">
        <OptionButtons
          label={t('design.screen')}
          value={screen}
          onChange={onScreenChange}
          options={Object.keys(SCREENS).map((id) => ({ value: id, label: t(`design.screen.${id}`) }))}
        />
      </div>

      <div className="design-stage" ref={stageRef}>
        <div className="design-frame" style={{ width: width * scale, height: height * scale }}>
          {/* links would leave the form, so they do nothing here */}
          <div
            className="design-screen"
            style={{ width, height, transform: `scale(${scale})`, '--preview-height': `${height}px` }}
            onClickCapture={(e) => e.target.closest('a') && e.preventDefault()}
          >
            <div className="design-scroller" data-menu-scroller>
              <LanguageOverride lang={lang} onChange={setLang}>
                <ThemeOverride theme={theme} onChange={setTheme}>
                  <MenuView business={business} />
                </ThemeOverride>
              </LanguageOverride>
            </div>
          </div>
        </div>
      </div>

      <p className="muted">{t(isSample ? 'design.sampleHint' : 'design.previewHint')}</p>
    </div>
  )
}

export default DesignPreview
