import { useState, useCallback } from 'react';
import { useJsonData } from '../../hooks/useJsonData';
import { Highlights } from './Highlights';
import { CertificateModal } from '../ui/CertificateModal';
import './CertificationsSection.css';

export function CertificationsSection() {
  const { data: certifications, loading } = useJsonData('certifications.json');
  const [preview, setPreview] = useState(null);

  const isSingleCard = Array.isArray(certifications) && certifications.length === 1;
  const handleClosePreview = useCallback(() => setPreview(null), []);

  return (
    <section className="certifications" aria-labelledby="certifications-title">
      <h2 id="certifications-title">Certifications</h2>

      {loading && (
        <div className="certs-loading">
          <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i>
          <span>Loading certifications...</span>
        </div>
      )}

      {Array.isArray(certifications) && certifications.length === 0 && (
        <div className="cert-card cert-card-empty">
          <h3>Certifications are on the way</h3>
          <p>New certifications will be published here soon.</p>
        </div>
      )}

      {Array.isArray(certifications) && certifications.length > 0 && (
        <div
          className={`certifications-list${isSingleCard ? ' certifications-list--single' : ''}`}
          id="certifications-list"
        >
          {certifications.map((cert, index) => {
            const dateRange =
              cert.issued && cert.expires ? `${cert.issued} – ${cert.expires}` : cert.issued;
            const issuerLine = [cert.issuer, dateRange].filter(Boolean).join(' · ');

            return (
              <article key={cert.credentialId || cert.title || index} className="cert-card">
                <h3>{cert.title}</h3>
                {issuerLine && <p className="cert-issuer">{issuerLine}</p>}
                {cert.description && <p className="cert-description">{cert.description}</p>}

                <Highlights items={cert.skillsLearned} label="Core Focus" details />

                {Array.isArray(cert.credentials) && cert.credentials.length > 0 ? (
                  <div className="cert-links-row">
                    {cert.credentials.map((cred, credIdx) => (
                      <button
                        key={cred.url || cred.label || credIdx}
                        type="button"
                        className="cert-preview-btn"
                        onClick={() => setPreview({ cert, index: credIdx })}
                      >
                        <i className="fa-regular fa-eye" aria-hidden="true"></i>
                        <span>{cred.label}</span>
                      </button>
                    ))}
                    {cert.verifyUrl && (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-preview-btn"
                      >
                        <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                        <span>Verify on Credly</span>
                      </a>
                    )}
                    {cert.credentialId && (
                      <span className="cert-id mono" title={cert.credentialId}>
                        ID {cert.credentialId.slice(0, 8)}
                      </span>
                    )}
                  </div>
                ) : (
                  cert.credentialUrl && (
                    <div className="cert-links-row">
                      <button
                        type="button"
                        className="cert-preview-btn"
                        onClick={() => setPreview({ cert, index: 0 })}
                      >
                        <i className="fa-regular fa-eye" aria-hidden="true"></i>
                        <span>Preview Certificate</span>
                      </button>
                    </div>
                  )
                )}
              </article>
            );
          })}
        </div>
      )}

      {preview && (
        <CertificateModal
          cert={preview.cert}
          initialIndex={preview.index}
          onClose={handleClosePreview}
        />
      )}
    </section>
  );
}
