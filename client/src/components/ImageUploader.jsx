import { useState, useRef } from 'react';

export default function ImageUploader({ images, setImages, maxImages = 8 }) {
  const inputRef = useRef();
  const [dragging, setDragging] = useState(false);

  function handleFiles(files) {
    const newFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    const total = images.length + newFiles.length;
    if (total > maxImages) {
      alert(`Maximum ${maxImages} images allowed`);
      return;
    }
    setImages(prev => [...prev, ...newFiles]);
  }

  function removeImage(index) {
    setImages(prev => prev.filter((_, i) => i !== index));
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-card p-8 text-center cursor-pointer transition-all duration-200
          ${dragging ? 'border-terracotta bg-terracotta/5' : 'border-cream-dark hover:border-terracotta/50 hover:bg-cream/50'}`}
      >
        <svg className="w-10 h-10 mx-auto mb-3 text-forest/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-forest/60 font-medium">Drag & drop images here, or click to browse</p>
        <p className="text-forest/40 text-sm mt-1">Min 2, max {maxImages} images (JPG, PNG, WebP)</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-3 mt-4">
          {images.map((img, i) => (
            <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-cream-dark group">
              <img
                src={URL.createObjectURL(img)}
                alt={`Upload ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-sm text-forest/50 mt-2">{images.length} of {maxImages} images selected</p>
    </div>
  );
}
