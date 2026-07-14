import { useState, useRef } from 'react';

// Storage requires Blaze plan — using base64 for now
// To enable cloud uploads: upgrade to Blaze, then set USE_STORAGE = true
const USE_STORAGE = false;
const MAX_PHOTOS = 4;
const MAX_SIZE_MB = 5;

export default function PhotoUpload({ photos = [], onPhotosChange }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const compressImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max dimensions logic to drastically shrink size
          const MAX_SIZE = 800;
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = Math.round(width);
          canvas.height = Math.round(height);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          // Compress to JPEG for 100% browser compatibility to guarantee small size
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
          resolve(dataUrl);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const processFiles = async (files) => {
    const validFiles = Array.from(files)
      .filter(f => f.type.startsWith('image/'))
      .filter(f => f.size <= MAX_SIZE_MB * 1024 * 1024)
      .slice(0, MAX_PHOTOS - photos.length);

    if (validFiles.length === 0) return;

    setUploading(true);

    try {
      const newPhotoUrls = [];

      for (const file of validFiles) {
        if (USE_STORAGE) {
          // Upload to Firebase Storage
          const fileName = `posts/${Date.now()}_${Math.random().toString(36).substring(2, 6)}_${file.name}`;
          const storageRef = ref(storage, fileName);
          const snapshot = await uploadBytes(storageRef, file);
          const downloadUrl = await getDownloadURL(snapshot.ref);
          newPhotoUrls.push(downloadUrl);
        } else {
          // Fallback: compress and convert to base64 data URL
          const dataUrl = await compressImage(file);
          newPhotoUrls.push(dataUrl);
        }
      }

      onPhotosChange([...photos, ...newPhotoUrls]);
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index) => {
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  return (
    <div>
      <label className="input-label">
        Photos ({photos.length}/{MAX_PHOTOS})
      </label>

      {/* Photo previews */}
      {photos.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
          gap: 'var(--space-sm)',
          marginBottom: 'var(--space-md)'
        }}>
          {photos.map((photo, i) => (
            <div key={i} style={{ position: 'relative', aspectRatio: '1', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <img
                src={photo}
                alt={`Photo ${i + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                onClick={() => removePhoto(i)}
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.6)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 'none',
                  cursor: 'pointer'
                }}
                aria-label="Remove photo"
              >
                <span className="material-symbols-rounded" style={{ fontSize: 16 }}>close</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload area */}
      {photos.length < MAX_PHOTOS && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: 'var(--space-xl)',
            borderRadius: 'var(--radius-md)',
            background: dragOver ? 'rgba(0, 91, 176, 0.08)' : 'var(--surface-container-low)',
            border: `2px dashed ${dragOver ? 'var(--primary)' : 'var(--outline-variant)'}`,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)'
          }}
        >
          {uploading ? (
            <>
              <span className="material-symbols-rounded" style={{ fontSize: 36, color: 'var(--primary)', animation: 'shake 0.5s ease infinite' }}>
                cloud_upload
              </span>
              <p className="text-body-md text-primary" style={{ marginTop: 'var(--space-sm)' }}>
                Uploading{USE_STORAGE ? ' to cloud' : ''}...
              </p>
            </>
          ) : (
            <>
              <span className="material-symbols-rounded" style={{ fontSize: 36, color: 'var(--outline)' }}>
                add_photo_alternate
              </span>
              <p className="text-body-md text-muted" style={{ marginTop: 'var(--space-sm)' }}>
                Tap to select or drag photos here
              </p>
              <p className="text-label-md text-muted">
                Max {MAX_SIZE_MB}MB per image • JPG, PNG, WEBP
              </p>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => processFiles(e.target.files)}
        style={{ display: 'none' }}
        id="photo-upload-input"
      />
    </div>
  );
}
