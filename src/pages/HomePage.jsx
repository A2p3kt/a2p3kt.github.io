import { useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useJsonData } from '../hooks/useJsonData';
import { Hero } from '../components/home/Hero';
import { SkillsSection } from '../components/home/SkillsSection';
import { FeaturedProjectsSection } from '../components/home/FeaturedProjectsSection';
import { TimelineSection } from '../components/home/TimelineSection';
import { CertificationsSection } from '../components/home/CertificationsSection';
import { DirectionSection } from '../components/home/DirectionSection';
import { ClosingNote } from '../components/home/ClosingNote';
import { ProjectModal } from '../components/projects/ProjectModal';
import './HomePage.css';

export function HomePage() {
  const { data: projects, loading, error } = useJsonData('projects.json');
  const [searchParams, setSearchParams] = useSearchParams();

  const projectIdParam = searchParams.get('project');

  const selectedProject = useMemo(() => {
    if (!projectIdParam || !Array.isArray(projects)) return null;
    return projects.find((project) => project.id === projectIdParam) || null;
  }, [projects, projectIdParam]);

  useEffect(() => {
    document.title = 'Toluwalase Ayoola | Backend & Cloud Engineering Student';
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
      <SkillsSection />
      <FeaturedProjectsSection
        projects={projects}
        loading={loading}
        error={error}
        onSelectProject={handleSelectProject}
      />
      <DirectionSection />
      <TimelineSection />
      <CertificationsSection />

      <ClosingNote />

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={handleCloseProject} />
      )}
    </main>
  );
}
