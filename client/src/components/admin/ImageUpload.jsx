import { useRef, useState } from 'react'
import { useLanguage } from '../../i18n.jsx'

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB, same as the server

// value: the image path (or ''), onChange(path): called after upload or removal
// upload(file): sends the file to the server and returns its path (admin or owner)
function ImageUpload({ value, onChange, upload, canRemove = true, small = false }) {
  const { t } = useLanguage()
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files[0]
    e.target.value = '' // so the same file can be picked again
    if (!file) return

    if (file.size > MAX_SIZE) {
      setError(t('image.tooBig'))
      return
    }

    setUploading(true)
    setError('')
    try {
      const path = await upload(file)
      onChange(path)
    } catch {
      setError(t('image.failed'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={small ? 'image-upload small' : 'image-upload'}>
      <div className="image-upload-preview">
        {value ? <img src={value} alt="" /> : <span>{t('image.none')}</span>}
      </div>

      <div className="image-upload-actions">
        <button type="button" className="secondary" onClick={() => inputRef.current.click()} disabled={uploading}>
          {uploading ? t('image.uploading') : value ? t('image.change') : t('image.upload')}
        </button>
        {value && canRemove && (
          <button type="button" className="link" onClick={() => onChange('')}>
            {t('image.remove')}
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} hidden />
    </div>
  )
}

export default ImageUpload
