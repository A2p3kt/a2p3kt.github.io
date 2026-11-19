import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import './ProjectModal.css';

export function ProjectModal({ project, onClose }) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const copyTimerRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!project) return;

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
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [project, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [project?.id]);

  if (!project) return null;

  const isInternalLive = typeof project.live === 'string' && project.live.startsWith('/');
  const liveText = project.liveLabel || 'Live demo';
  const repoLinks = Array.isArray(project.repos) && project.repos.length > 0
    ? project.repos
    : project.github
      ? [{ label: 'View source on GitHub', url: project.github }]
      : [];

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore clipboard write errors in restricted contexts
    }
  };

  return createPortal(
    <div
      className="modal-overlay open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-panel">
        <button
          ref={closeBtnRef}
          className="modal-close"
          onClick={onClose}
          aria-label="Close modal"
          type="button"
        >
          ✕
        </button>

        <div className="modal-body">
          {project.pillarLabel && (
            <span className="modal-pillar-badge mono">{project.pillarLabel}</span>
          )}

          {Array.isArray(project.stack) && project.stack.length > 0 && (
            <div className="modal-stack">
              {project.stack.map((tech) => (
                <span key={tech} className="mono tag">
                  {tech}
                </span>
              ))}
            </div>
          )}

          <h2 className="modal-title" id="modal-title">
            {project.title}
          </h2>
          <p className="modal-tagline">{project.tagline}</p>

          {project.impact && (
            <div className="modal-impact">
              <span className="modal-impact-label mono">Outcome</span>
              <p>{project.impact}</p>
            </div>
          )}

          <div className="modal-sections">
            {project.problem && (
              <div className="modal-section">
                <h3>Problem</h3>
                <p>{project.problem}</p>
              </div>
            )}

            {project.solution && (
              <div className="modal-section">
                <h3>Solution</h3>
                <p>{project.solution}</p>
              </div>
            )}

            {project.architecture && (
              <div className="modal-section">
                <h3>Architecture</h3>
                <p>{project.architecture}</p>
              </div>
            )}
          </div>

          <div className="modal-footer">
            {repoLinks.map((repo) => (
              <a
                key={repo.url}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="modal-github-link"
              >
                <i className="fa-brands fa-github" aria-hidden="true"></i>
                <span>{repo.label} ↗</span>
              </a>
            ))}

            {project.live && (
              isInternalLive ? (
                <Link to={project.live} className="modal-live-link">
                  <i className="fa-solid fa-rocket" aria-hidden="true"></i>
                  <span>{liveText}</span>
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
              ) : (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="modal-live-link"
                >
                  <i className="fa-solid fa-rocket" aria-hidden="true"></i>
                  <span>{liveText}</span>
                  <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                </a>
              )
            )}

            <button
              type="button"
              className="modal-copy-btn"
              onClick={handleCopyLink}
              aria-label="Copy shareable project link"
            >
              <i className={`fa-solid ${copied ? 'fa-check' : 'fa-link'}`} aria-hidden="true"></i>
              <span>{copied ? 'Link copied' : 'Copy link'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
