import { useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { useJsonData } from '../hooks/useJsonData';
import { ProjectGrid } from '../components/projects/ProjectGrid';
import { ProjectModal } from '../components/projects/ProjectModal';
import './ProjectsPage.css';

const PILLAR_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'data', label: 'Data layer' },
  { id: 'backend', label: 'Services & APIs' },
  { id: 'cloud-security', label: 'Cloud & deploy' },
];

const VALID_FILTERS = new Set(PILLAR_FILTERS.map((f) => f.id));

export function ProjectsPage() {
  const { data: projects, loading, error } = useJsonData('projects.json');
  const [searchParams, setSearchParams] = useSearchParams();
  const outletContext = useOutletContext() || {};
  const { openResume } = outletContext;

  const pillarParam = searchParams.get('pillar');
  const activeFilter = VALID_FILTERS.has(pillarParam) ? pillarParam : 'all';
  const projectIdParam = searchParams.get('project');

  const selectedProject = useMemo(() => {
    if (!projectIdParam || !Array.isArray(projects)) return null;
    return projects.find((project) => project.id === projectIdParam) || null;
  }, [projects, projectIdParam]);

  useEffect(() => {
    document.title = 'Projects | Toluwalase Ayoola';
    window.scrollTo(0, 0);
  }, []);

  const counts = useMemo(() => {
    if (!Array.isArray(projects)) {
      return { all: 0, data: 0, backend: 0, 'cloud-security': 0 };
    }
    return {
      all: projects.length,
      data: projects.filter((p) => Array.isArray(p.pillars) && p.pillars.includes('data')).length,
      backend: projects.filter((p) => Array.isArray(p.pillars) && p.pillars.includes('backend')).length,
      'cloud-security': projects.filter(
        (p) => Array.isArray(p.pillars) && p.pillars.includes('cloud-security')
      ).length,
    };
  }, [projects]);

  const flagshipProjects = useMemo(() => {
    if (!Array.isArray(projects)) return [];
    return projects.filter((project) => project.featured);
  }, [projects]);

  const moreProjects = useMemo(() => {
    if (!Array.isArray(projects)) return [];
    return projects.filter((project) => !project.featured);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!Array.isArray(projects) || activeFilter === 'all') return [];
    return projects.filter(
      (project) => Array.isArray(project.pillars) && project.pillars.includes(activeFilter)
    );
  }, [projects, activeFilter]);

  const handleFilterChange = useCallback(
    (filterId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (filterId === 'all') {
            next.delete('pillar');
          } else {
            next.set('pillar', filterId);
          }
          return next;
        },
        { replace: true, preventScrollReset: true }
      );
    },
    [setSearchParams]
  );

  const handleSelectProject = useCallback(
    (project) => {
      if (!project?.id) return;
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('project', project.id);
          return next;
        },
        { preventScrollReset: true }
      );
    },
    [setSearchParams]
  );

  const handleCloseProject = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('project');
        return next;
      },
      { replace: true, preventScrollReset: true }
    );
  }, [setSearchParams]);

  return (
    <main className="projects-page">
      <h1>Projects</h1>
      <p className="subtitle">
        Backend and cloud projects, newest work first. Filter by layer to see the work behind each part of the stack.
      </p>

      <div className="project-filters" role="group" aria-label="Filter projects by engineering pillar">
        {PILLAR_FILTERS.map((filter) => {
          const isActive = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              className={`filter-pill${isActive ? ' active' : ''}`}
              aria-pressed={isActive}
              onClick={() => handleFilterChange(filter.id)}
            >
              <span>{filter.label}</span>
              {Array.isArray(projects) && (
                <span className="filter-count mono">{counts[filter.id]}</span>
              )}
            </button>
          );
        })}
      </div>

      {loading || error || !Array.isArray(projects) ? (
        <ProjectGrid
          projects={projects}
          loading={loading}
          error={error}
          onSelectProject={handleSelectProject}
        />
      ) : activeFilter === 'all' ? (
        <>
          <section className="projects-group" aria-labelledby="flagship-projects-heading">
            <h2 id="flagship-projects-heading" className="projects-group-title">
              Flagship Projects
            </h2>
            <ProjectGrid
              projects={flagshipProjects}
              loading={false}
              error={null}
              onSelectProject={handleSelectProject}
            />
          </section>

          {moreProjects.length > 0 && (
            <section className="projects-group" aria-labelledby="more-projects-heading">
              <h2 id="more-projects-heading" className="projects-group-title">
                More Projects
              </h2>
              <ProjectGrid
                projects={moreProjects}
                loading={false}
                error={null}
                onSelectProject={handleSelectProject}
              />
            </section>
          )}
        </>
      ) : (
        <ProjectGrid
          projects={filteredProjects}
          loading={false}
          error={null}
          onSelectProject={handleSelectProject}
        />
      )}

      <section className="projects-cta" aria-label="Collaboration call to action">
        <h2>What will I build next?</h2>
        <p>
          Want to collaborate or discuss an internship role? Shoot me a mail at{' '}
          <a href="mailto:hello@toluwalase.dev">hello@toluwalase.dev</a>
          {openResume && (
            <>
              {' '}or{' '}
              <button
                type="button"
                className="projects-cta-resume-btn"
                onClick={openResume}
              >
                preview my resume
              </button>
              .
            </>
          )}
        </p>
      </section>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={handleCloseProject} />
      )}
    </main>
  );
}
