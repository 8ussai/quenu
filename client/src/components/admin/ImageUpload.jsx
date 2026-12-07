import { useRef, useState } from 'react'
import { uploadImage } from '../../adminApi.js'

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB, same as the server

// value: the image path (or ''), onChange(path): called after upload or removal
function ImageUpload({ value, onChange, canRemove = true, small = false }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files[0]
    e.target.value = '' // so the same file can be picked again
    if (!file) return

    if (file.size > MAX_SIZE) {
      setError('الصورة أكبر من 2 ميغا')
      return
    }

    setUploading(true)
    setError('')
    try {
      const path = await uploadImage(file)
      onChange(path)
    } catch {
      setError('ما قدرنا نرفع الصورة')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={small ? 'image-upload small' : 'image-upload'}>
      <div className="image-upload-preview">
        {value ? <img src={value} alt="" /> : <span>لا يوجد صورة</span>}
      </div>

      <div className="image-upload-actions">
        <button type="button" className="secondary" onClick={() => inputRef.current.click()} disabled={uploading}>
          {uploading ? 'جاري الرفع...' : value ? 'تغيير' : 'رفع صورة'}
        </button>
        {value && canRemove && (
          <button type="button" className="link" onClick={() => onChange('')}>
            إزالة
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} hidden />
    </div>
  )
}

export default ImageUpload
