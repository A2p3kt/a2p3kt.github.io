import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { parseResumeMarkdown } from '../../utils/parseResumeMarkdown';
import './ResumeModal.css';

function renderInlineTokens(tokens, keyPrefix) {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'strong':
        return <strong key={key}>{renderInlineTokens(token.children, key)}</strong>;
      case 'em':
        return <em key={key}>{renderInlineTokens(token.children, key)}</em>;
      case 'code':
        return <code key={key}>{token.value}</code>;
      case 'link':
        return (
          <a
            key={key}
            href={token.href}
            {...(token.external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
          >
            {renderInlineTokens(token.children, key)}
          </a>
        );
      case 'text':
      default:
        return token.value;
    }
  });
}

function renderBlocks(blocks) {
  return blocks.map((block, idx) => {
    const key = `block-${idx}`;
    switch (block.type) {
      case 'h1':
        return <h1 key={key}>{renderInlineTokens(block.children, key)}</h1>;
      case 'h2':
        return <h2 key={key}>{renderInlineTokens(block.children, key)}</h2>;
      case 'h3':
        return <h3 key={key}>{renderInlineTokens(block.children, key)}</h3>;
      case 'hr':
        return <hr key={key} />;
      case 'ul':
        return (
          <ul key={key}>
            {block.items.map((item, itemIdx) => (
              <li key={`${key}-li-${itemIdx}`}>
                {renderInlineTokens(item, `${key}-li-${itemIdx}`)}
              </li>
            ))}
          </ul>
        );
      case 'p':
      default:
        return <p key={key}>{renderInlineTokens(block.children, key)}</p>;
    }
  });
}

export function ResumeModal({ isOpen, onClose }) {
  const [markdown, setMarkdown] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
  const resumeUrl = `${basePath}/data/my_resume.docx.md`;

  useEffect(() => {
    if (!isOpen || markdown !== null) return;

    let isCancelled = false;
    setLoading(true);
    setError(null);

    fetch(resumeUrl)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load resume (HTTP ${res.status})`);
        }
        return res.text();
      })
      .then((text) => {
        if (!isCancelled) {
          setMarkdown(text);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [isOpen, markdown, resumeUrl]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('printing-resume');

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.classList.remove('printing-resume');
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const blocks = useMemo(() => {
    if (!markdown) return [];
    return parseResumeMarkdown(markdown);
  }, [markdown]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="resume-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div className="resume-modal-panel">
        <header className="resume-modal-toolbar">
          <div className="resume-modal-heading">
            <i className="fa-regular fa-file-lines" aria-hidden="true"></i>
            <span id="resume-modal-title">Resume Preview · 1 Page</span>
          </div>

          <div className="resume-modal-actions">
            <button
              type="button"
              className="resume-toolbar-btn resume-toolbar-btn--primary"
              onClick={() => window.print()}
              disabled={loading || Boolean(error)}
            >
              <i className="fa-solid fa-print" aria-hidden="true"></i>
              <span>Save as PDF / Print</span>
            </button>

            <a
              href={resumeUrl}
              download="Toluwalase_Ayoola_Resume.md"
              className="resume-toolbar-btn"
            >
              <i className="fa-solid fa-download" aria-hidden="true"></i>
              <span>Download .md</span>
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              className="resume-modal-close"
              onClick={onClose}
              aria-label="Close resume preview"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="resume-modal-content">
          {loading && (
            <div className="resume-status">
              <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i>
              <span>Loading resume...</span>
            </div>
          )}

          {error && (
            <div className="resume-status resume-status--error">
              <p>Unable to load resume preview: {error}</p>
            </div>
          )}

          {!loading && !error && markdown && (
            <article className="resume-sheet">{renderBlocks(blocks)}</article>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
