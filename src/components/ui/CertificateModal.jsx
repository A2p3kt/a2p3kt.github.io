import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import './CertificateModal.css';

function resolveCredentialUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
  const cleanPath = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${basePath}${cleanPath}`;
}

function isPdfCredential(cred, resolvedUrl) {
  if (!cred) return false;
  if (cred.type === 'pdf') return true;
  const cleanUrl = (resolvedUrl || '').split(/[?#]/)[0].toLowerCase();
  return cleanUrl.endsWith('.pdf');
}

export function CertificateModal({ cert, initialIndex = 0, onClose }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [imgStatus, setImgStatus] = useState('loading');

  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const imgRef = useRef(null);

  const credentials = useMemo(() => {
    if (!cert) return [];
    if (Array.isArray(cert.credentials) && cert.credentials.length > 0) {
      return cert.credentials;
    }
    if (cert.credentialUrl) {
      return [{ label: 'Certificate', url: cert.credentialUrl }];
    }
    return [];
  }, [cert]);

  const safeIndex = activeIndex >= 0 && activeIndex < credentials.length ? activeIndex : 0;
  const activeCred = credentials[safeIndex] || null;
  const resolvedUrl = activeCred ? resolveCredentialUrl(activeCred.url) : '';
  const isPdf = isPdfCredential(activeCred, resolvedUrl);

  useEffect(() => {
    setActiveIndex(initialIndex);
  }, [cert, initialIndex]);

  useEffect(() => {
    if (!resolvedUrl || isPdf) {
      setImgStatus('ready');
      return;
    }
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setImgStatus('loaded');
    } else {
      setImgStatus('loading');
    }
  }, [resolvedUrl, isPdf]);

  useEffect(() => {
    if (!cert) return;

    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [cert, onClose]);

  if (!cert || !activeCred) return null;

  const dateRange =
    cert.issued && cert.expires ? `${cert.issued} – ${cert.expires}` : cert.issued;
  const issuerLine = [cert.issuer, dateRange].filter(Boolean).join(' · ');

  return createPortal(
    <div
      className="cert-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
    >
      <div className="cert-modal-panel">
        <header className="cert-modal-header">
          <div className="cert-modal-meta">
            <h2 id="cert-modal-title">{cert.title}</h2>
            {issuerLine && <p className="cert-modal-issuer">{issuerLine}</p>}
            {cert.credentialId && (
              <p className="cert-modal-id mono">Credential ID: {cert.credentialId}</p>
            )}
          </div>

          <div className="cert-modal-actions">
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cert-modal-btn"
            >
              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
              <span>Open in new tab</span>
            </a>

            {cert.verifyUrl && (
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cert-modal-btn cert-modal-btn--primary"
              >
                <i className="fa-solid fa-certificate" aria-hidden="true"></i>
                <span>Verify on Credly</span>
              </a>
            )}

            {(isPdf || activeCred.downloadName) && (
              <a
                href={resolvedUrl}
                download={activeCred.downloadName || true}
                className="cert-modal-btn cert-modal-btn--primary"
              >
                <i className="fa-solid fa-download" aria-hidden="true"></i>
                <span>Download PDF</span>
              </a>
            )}

            <button
              ref={closeBtnRef}
              type="button"
              className="cert-modal-close"
              onClick={onClose}
              aria-label="Close certificate preview"
            >
              ✕
            </button>
          </div>
        </header>

        {credentials.length > 1 && (
          <div className="cert-modal-tabs" role="tablist" aria-label="Select certificate">
            {credentials.map((cred, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={cred.url || cred.label || idx}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`cert-modal-tab${isSelected ? ' active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {cred.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="cert-modal-stage">
          {isPdf ? (
            <div className="cert-pdf-wrapper">
              <div className="cert-pdf-frame">
                <iframe
                  src={`${resolvedUrl}#view=FitH&toolbar=0&navpanes=0`}
                  title={`${cert.title} — ${activeCred.label || 'Certificate'}`}
                  className="cert-preview-iframe"
                />
              </div>
              <p className="cert-pdf-hint">
                If the inline PDF doesn&apos;t render on your browser,{' '}
                <a href={resolvedUrl} target="_blank" rel="noopener noreferrer">
                  open full PDF ↗
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="cert-image-wrapper">
              {imgStatus === 'loading' && (
                <div className="cert-preview-status">
                  <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i>
                  <span>Loading certificate...</span>
                </div>
              )}

              {imgStatus === 'error' ? (
                <div className="cert-preview-status cert-preview-status--error">
                  <p>Unable to load certificate preview inline.</p>
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-modal-btn cert-modal-btn--primary"
                  >
                    <span>View Certificate Directly</span>
                    <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                  </a>
                </div>
              ) : (
                <img
                  ref={imgRef}
                  key={resolvedUrl}
                  src={resolvedUrl}
                  alt={`${cert.title} — ${activeCred.label || 'Certificate'}`}
                  className={`cert-preview-image${imgStatus === 'loaded' ? ' is-loaded' : ''}`}
                  onLoad={() => setImgStatus('loaded')}
                  onError={() => setImgStatus('error')}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
