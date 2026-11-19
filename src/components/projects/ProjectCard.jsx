import { Link } from 'react-router-dom';
import './ProjectCard.css';

export function ProjectCard({ project, onSelect }) {
  const handleKeyDown = (e) => {
    if (e.target.closest('a, button')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(project);
    }
  };

  const handleCardClick = (e) => {
    if (e.target.closest('a, button')) return;
    onSelect(project);
  };

  const isInternalLive = typeof project.live === 'string' && project.live.startsWith('/');
  const liveText = project.liveLabel || 'Live demo';

  return (
    <article
      className="project-card"
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      aria-label={`View details for ${project.title}`}
    >
      {project.pillarLabel && (
        <div className="project-card-top">
          <span className="project-pillar-badge mono">{project.pillarLabel}</span>
          {project.live && (
            <span className="project-live-pill mono" aria-hidden="true">
              <span className="project-live-dot"></span>
              Live
            </span>
          )}
        </div>
      )}

      <h3 className="project-title">{project.title}</h3>
      <p className="project-tagline">{project.tagline}</p>

      {project.impact && (
        <p className="project-impact">
          <span className="project-impact-arrow" aria-hidden="true">▸</span>
          <span>{project.impact}</span>
        </p>
      )}

      {Array.isArray(project.stack) && project.stack.length > 0 && (
        <div className="project-stack">
          {project.stack.map((tech) => (
            <span key={tech} className="mono tag">
              {tech}
            </span>
          ))}
        </div>
      )}

      <div className="project-card-actions">
        <span className="project-card-more">Architecture &amp; details →</span>

        {project.live && (
          isInternalLive ? (
            <Link
              to={project.live}
              className="project-card-live-link"
              onClick={(e) => e.stopPropagation()}
            >
              <span>{liveText}</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </Link>
          ) : (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="project-card-live-link"
              onClick={(e) => e.stopPropagation()}
            >
              <span>{liveText}</span>
              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
            </a>
          )
        )}
      </div>
    </article>
  );
}
