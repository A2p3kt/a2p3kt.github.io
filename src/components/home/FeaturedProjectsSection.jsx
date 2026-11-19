import { Link } from 'react-router-dom';
import { ProjectGrid } from '../projects/ProjectGrid';
import './FeaturedProjectsSection.css';

export function FeaturedProjectsSection({ projects, loading, error, onSelectProject }) {
  const featuredProjects = Array.isArray(projects)
    ? projects.filter((project) => project.featured)
    : [];

  return (
    <section
      className="featured-projects"
      id="featured-projects"
      aria-labelledby="featured-projects-title"
    >
      <div className="featured-projects-header">
        <div>
          <h2 id="featured-projects-title">Selected Projects</h2>
          <p className="featured-projects-subtitle">
            Four builds tracing the stack from serverless data ingestion to backend APIs and security.
          </p>
        </div>

        <Link to="/projects" className="featured-projects-all">
          All projects →
        </Link>
      </div>

      <ProjectGrid
        projects={featuredProjects}
        loading={loading}
        error={error}
        onSelectProject={onSelectProject}
      />
    </section>
  );
}
