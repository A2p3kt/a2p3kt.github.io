import { useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { useJsonData } from '../hooks/useJsonData';
import { Hero } from '../components/home/Hero';
import { SkillsSection } from '../components/home/SkillsSection';
import { FeaturedProjectsSection } from '../components/home/FeaturedProjectsSection';
import { TimelineSection } from '../components/home/TimelineSection';
import { CertificationsSection } from '../components/home/CertificationsSection';
import { QuoteBox } from '../components/home/QuoteBox';
import { ProjectModal } from '../components/projects/ProjectModal';
import './HomePage.css';

export function HomePage() {
  const { data: projects, loading, error } = useJsonData('projects.json');
  const [searchParams, setSearchParams] = useSearchParams();
  const outletContext = useOutletContext() || {};
  const { openResume } = outletContext;

  const projectIdParam = searchParams.get('project');

  const selectedProject = useMemo(() => {
    if (!projectIdParam || !Array.isArray(projects)) return null;
    return projects.find((project) => project.id === projectIdParam) || null;
  }, [projects, projectIdParam]);

  useEffect(() => {
    document.title = 'Toluwalase Ayoola | Backend & Data Engineer';
    window.scrollTo(0, 0);
  }, []);

  const handleOpenProjectById = useCallback(
    (projectId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('project', projectId);
          return next;
        },
        { preventScrollReset: true }
      );
    },
    [setSearchParams]
  );

  const handleSelectProject = useCallback(
    (project) => {
      if (project?.id) {
        handleOpenProjectById(project.id);
      }
    },
    [handleOpenProjectById]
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
    <main className="home-page">
      <Hero />
      <SkillsSection onSelectProjectId={handleOpenProjectById} />
      <FeaturedProjectsSection
        projects={projects}
        loading={loading}
        error={error}
        onSelectProject={handleSelectProject}
      />
      <TimelineSection />
      <CertificationsSection />

      <section className="home-cta" aria-labelledby="home-cta-title">
        <div className="home-cta-copy">
          <h2 id="home-cta-title">Looking for a Backend, Data, or Cloud intern?</h2>
          <p>
            I&apos;m a Business IT student in Helsinki graduating in July 2027, available for engineering internships where I can build reliable pipelines, APIs, and cloud infrastructure.
          </p>
        </div>

        <div className="home-cta-actions">
          <a href="mailto:hello@toluwalase.dev" className="home-cta-btn home-cta-btn--primary">
            <i className="fa-solid fa-envelope" aria-hidden="true"></i>
            <span>hello@toluwalase.dev</span>
          </a>

          {openResume && (
            <button
              type="button"
              className="home-cta-btn"
              onClick={openResume}
            >
              <i className="fa-regular fa-file-lines" aria-hidden="true"></i>
              <span>Preview Resume</span>
            </button>
          )}
        </div>
      </section>

      <QuoteBox />

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={handleCloseProject} />
      )}
    </main>
  );
}
