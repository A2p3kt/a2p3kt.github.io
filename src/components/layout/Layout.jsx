import { useState, useCallback, useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ResumeModal } from '../ui/ResumeModal';

export function Layout() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const openResume = useCallback(() => setIsResumeOpen(true), []);
  const closeResume = useCallback(() => setIsResumeOpen(false), []);

  const outletContext = useMemo(() => ({ openResume }), [openResume]);

  return (
    <div className="app-shell">
      <Navbar onOpenResume={openResume} />
      <Outlet context={outletContext} />
      <Footer />
      <ResumeModal isOpen={isResumeOpen} onClose={closeResume} />
    </div>
  );
}
