import React, { useEffect, useState } from 'react';
import { extractDocumentFileName, fetchProtectedDocumentBlobUrl } from '../utils/documentUtils';

const ProtectedImage = ({ path, fallback, alt, className, style }) => {
  const [src, setSrc] = useState(fallback || '');

  useEffect(() => {
    let active = true;
    let createdBlobUrl = null;

    if (!path) {
      setSrc(fallback || '');
      return undefined;
    }

    const cleanPath = String(path).replace(/\\/g, '/');
    if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
      setSrc(cleanPath);
      return undefined;
    }

    const fileName = extractDocumentFileName(cleanPath);
    if (!fileName) {
      setSrc(fallback || '');
      return undefined;
    }

    fetchProtectedDocumentBlobUrl(fileName)
      .then((blobUrl) => {
        if (!active) {
          if (blobUrl && blobUrl.startsWith('blob:')) window.URL.revokeObjectURL(blobUrl);
          return;
        }
        createdBlobUrl = blobUrl;
        setSrc(blobUrl || fallback || '');
      })
      .catch(() => {
        if (active) setSrc(fallback || '');
      });

    return () => {
      active = false;
      if (createdBlobUrl && createdBlobUrl.startsWith('blob:')) {
        window.URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [path, fallback]);

  return !src ? (
    <div
      className={`d-flex flex-column align-items-center justify-content-center bg-white text-muted border rounded p-2 ${className || ''}`}
      style={style}
      role="img"
      aria-label={alt || 'No document uploaded'}
    >
      <i className="bi bi-file-earmark-x fs-3 text-secondary mb-1"></i>
      <span className="small text-muted">No document uploaded</span>
    </div>
  ) : (
    <img src={src} alt={alt} className={className} style={style} />
  );
};

export default ProtectedImage;
