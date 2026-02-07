import { useState, useRef } from 'react';

export default function ImageUploader({ images = [], onChange, maxImages = 10 }) {
    const [dragging, setDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);

        const files = Array.from(e.dataTransfer.files).filter(
            file => file.type.startsWith('image/')
        );
        handleFiles(files);
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
    };

    const handleFiles = (files) => {
        const remainingSlots = maxImages - images.length;
        const filesToAdd = files.slice(0, remainingSlots);

        const newImages = filesToAdd.map(file => ({
            file,
            preview: URL.createObjectURL(file),
            isPrimary: images.length === 0 && filesToAdd.indexOf(file) === 0
        }));

        onChange([...images, ...newImages]);
    };

    const removeImage = (index) => {
        const newImages = images.filter((_, i) => i !== index);
        // If we removed primary, make first one primary
        if (images[index]?.isPrimary && newImages.length > 0) {
            newImages[0].isPrimary = true;
        }
        onChange(newImages);
    };

    const setPrimary = (index) => {
        const newImages = images.map((img, i) => ({
            ...img,
            isPrimary: i === index
        }));
        onChange(newImages);
    };

    return (
        <div>
            <div
                className={`image-uploader ${dragging ? 'dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                />
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>📷</div>
                <p style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>
                    Drop images here or click to upload
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    {images.length} / {maxImages} images
                </p>
            </div>

            {images.length > 0 && (
                <div className="image-grid">
                    {images.map((image, index) => (
                        <div
                            key={index}
                            className={`image-preview ${image.isPrimary ? 'primary' : ''}`}
                        >
                            <img
                                src={image.preview || image.url}
                                alt={`Product ${index + 1}`}
                            />
                            <div className="image-preview-actions">
                                {!image.isPrimary && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-primary"
                                        onClick={() => setPrimary(index)}
                                        title="Set as primary"
                                    >
                                        ⭐
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="btn btn-sm btn-danger"
                                    onClick={() => removeImage(index)}
                                    title="Remove"
                                >
                                    🗑️
                                </button>
                            </div>
                            {image.isPrimary && (
                                <div style={{
                                    position: 'absolute',
                                    top: '4px',
                                    left: '4px',
                                    background: 'var(--accent)',
                                    color: 'white',
                                    fontSize: '10px',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    fontWeight: '600'
                                }}>
                                    PRIMARY
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
