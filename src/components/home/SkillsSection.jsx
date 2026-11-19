import { Link } from 'react-router-dom';
import { useJsonData } from '../../hooks/useJsonData';
import { Highlights } from './Highlights';
import './SkillsSection.css';

export function SkillsSection({ onSelectProjectId }) {
  const { data: skills, loading, error } = useJsonData('core-skills.json');

  return (
    <section className="skills" id="pillars" aria-labelledby="skills-title">
      <div className="skills-header">
        <h2 id="skills-title">Core Pillars</h2>
        <p className="skills-subtitle mono">
          Data in → backend processing → secure cloud infrastructure
        </p>
      </div>

      {loading && (
        <div className="skills-loading">
          <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i>
          <span>Loading pillars...</span>
        </div>
      )}

      {error && (
        <div className="skills-error">
          <p>Unable to load pillars at this time.</p>
        </div>
      )}

      {Array.isArray(skills) && (
        <div className="skills-list" id="skills-list">
          {skills.map((skill, index) => (
            <article key={skill.id || skill.title || index} className="skill-card">
              {skill.step && (
                <span className="skill-step-badge mono">Pillar {skill.step}</span>
              )}
              <h3>{skill.title}</h3>
              <p className="skill-summary">{skill.summary}</p>

              <Highlights items={skill.capabilities} label="Key Capabilities" details />

              {Array.isArray(skill.proofProjects) && skill.proofProjects.length > 0 && (
                <div className="skill-proof">
                  <span className="skill-proof-label mono">Proven in</span>
                  <div className="skill-proof-links">
                    {skill.proofProjects.map((proof) =>
                      onSelectProjectId ? (
                        <button
                          key={proof.id}
                          type="button"
                          className="skill-proof-pill"
                          onClick={() => onSelectProjectId(proof.id)}
                        >
                          <span>{proof.label}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      ) : (
                        <Link
                          key={proof.id}
                          to={`/projects?project=${encodeURIComponent(proof.id)}`}
                          className="skill-proof-pill"
                        >
                          <span>{proof.label}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      )
                    )}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
