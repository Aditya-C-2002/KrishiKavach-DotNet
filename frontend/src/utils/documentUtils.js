import api from '../api/axiosConfig';

export const extractDocumentFileName = (path) => {
  if (!path) return null;
  const cleanPath = String(path).replace(/\\/g, '/');
  if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
    return null;
  }
  const parts = cleanPath.split('/').filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : null;
};

export const fetchProtectedDocumentBlobUrl = async (path) => {
  if (!path) return null;
  const cleanPath = String(path).replace(/\\/g, '/');
  if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
    return cleanPath;
  }
  const fileName = extractDocumentFileName(cleanPath);
  if (!fileName) return null;

  const response = await api.get(`/documents/${encodeURIComponent(fileName)}`, {
    responseType: 'blob',
  });
  return window.URL.createObjectURL(response.data);
};

export const downloadProtectedDocument = async (path, defaultFileName, fallbackUrl) => {
  const fileName = extractDocumentFileName(path);

  if (fileName) {
    try {
      const response = await api.get(`/documents/${encodeURIComponent(fileName)}`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = defaultFileName || fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      return;
    } catch (err) {
      console.error('Protected document download failed:', err);
      alert('Unable to download document. Please verify your session and permissions.');
      return;
    }
  }

  const target = path || fallbackUrl;
  if (!target) {
    alert('No document file attached.');
    return;
  }

  window.open(target, '_blank', 'noopener,noreferrer');
};
