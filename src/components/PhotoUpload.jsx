import { useState, useRef } from 'react';

export default function PhotoUpload({ photos, onPhotosChange, maxPhotos = 3 }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = (files) => {
    const newPhotos = [...photos];
    for (const file of files) {
      if (newPhotos.length >= maxPhotos) break;
      if (!file.type.startsWith('image/')) continue;
      if (file.size > 5 * 1024 * 1024) continue; // 5MB limit

      const reader = new FileReader();
      reader.onload = (e) => {
        newPhotos.push(e.target.result);
        onPhotosChange([...newPhotos]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const removePhoto = (index) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  };

  return (
    <div>
      <label className="input-label">
        <span className="material-symbols-rounded icon-sm" style={{ marginRight: 4 }}>photo_camera</span>
        Photos ({photos.length}/{maxPhotos})
      </label>

      {/* Upload area */}
      {photos.length < maxPhotos && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          style={{
            padding: 'var(--space-xl) var(--space-md)',
            borderRadius: 'var(--radius-md)',
            background: dragActive ? 'var(--surface-container-highest)' : 'var(--surface-container-low)',
            border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--outline-variant)'}`,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all var(--transition-normal)'
          }}
          id="photo-upload-area"
        >
          <span className="material-symbols-rounded" style={{ fontSize: 40, color: 'var(--outline)', display: 'block', marginBottom: 'var(--space-sm)' }}>
            add_photo_alternate
          </span>
          <p className="text-label-lg text-muted">Tap to upload or drag photos here</p>
          <p className="text-label-md text-muted">Max 5MB per photo • JPG, PNG</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        style={{ display: 'none' }}
      />

      {/* Photo previews */}
      {photos.length > 0 && (
        <div className="flex gap-sm" style={{ marginTop: 'var(--space-md)', flexWrap: 'wrap' }}>
          {photos.map((photo, i) => (
            <div
              key={i}
              style={{
                position: 'relative',
                width: 80,
                height: 80,
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden'
              }}
            >
              <img
                src={photo}
                alt={`Upload ${i + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                onClick={() => removePhoto(i)}
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.6)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                id={`remove-photo-${i}`}
              >
                <span className="material-symbols-rounded" style={{ fontSize: 14 }}>close</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
