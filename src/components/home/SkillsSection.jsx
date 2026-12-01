import { useJsonData } from '../../hooks/useJsonData';
import './SkillsSection.css';

export function SkillsSection() {
  const { data: groups, error } = useJsonData('core-skills.json');

  return (
    <section className="skills" id="skills" aria-labelledby="skills-title">
      <div className="skills-header">
        <h2 id="skills-title">What I Can Do</h2>
        <p className="skills-subtitle">The languages, frameworks and platforms I work with. The projects below show them in use.</p>
      </div>

      {error && <p className="skills-error">Unable to load skills right now.</p>}

      {Array.isArray(groups) && (
        <dl className="skills-table">
          {groups.map((group) => (
            <div key={group.id} className="skills-row">
              <dt>{group.title}</dt>
              <dd>{group.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
