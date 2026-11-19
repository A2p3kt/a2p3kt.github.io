import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

const PIPELINE_STEPS = [
  { step: '01', label: 'Data In (ETL)' },
  { step: '02', label: 'Backend Services' },
  { step: '03', label: 'Cloud & Security' },
];

export function Hero() {
  const fullText = "Hey 👋🏾, I'm Toluwalase Ayoola";
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [isPhotoActive, setIsPhotoActive] = useState(false);
  const photoTimerRef = useRef(null);

  // Typing animation
  useEffect(() => {
    // If user prefers reduced motion, show full text immediately
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedText(fullText);
      setIsTyping(false);
      return;
    }

    const characters = Array.from(fullText);
    let currentIndex = 0;
    let timerId;

    const startTyping = () => {
      const typeNext = () => {
        if (currentIndex < characters.length) {
          currentIndex += 1;
          setTypedText(characters.slice(0, currentIndex).join(''));
          const delay = currentIndex < 10 ? 95 : 55;
          timerId = setTimeout(typeNext, delay);
        } else {
          setIsTyping(false);
        }
      };

      timerId = setTimeout(typeNext, 220);
    };

    startTyping();

    return () => clearTimeout(timerId);
  }, []);

  useEffect(() => {
    return () => {
      if (photoTimerRef.current) clearTimeout(photoTimerRef.current);
    };
  }, []);

  const handlePhotoTap = () => {
    if (photoTimerRef.current) clearTimeout(photoTimerRef.current);
    setIsPhotoActive(true);
    photoTimerRef.current = setTimeout(() => {
      setIsPhotoActive(false);
    }, 1400);
  };

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>
          <span className={`block hero-typing ${isTyping ? 'is-typing' : ''}`}>
            {typedText}
          </span>
        </h1>

        <p className="hero-role">Backend &amp; Data Engineer | Cloud &amp; Security-Minded</p>

        <p className="hero-sub">
          I build the pipelines that move data, the backend services that process it, and the cloud infrastructure that keeps it running securely. Working with Python (Django, FastAPI) and Java (Spring Boot), I focus on reliable APIs, automated ETL workflows on AWS, and security-first systems.
        </p>

        <a href="#pillars" className="pipeline-strip" aria-label="Jump to core engineering pillars">
          {PIPELINE_STEPS.map((item, idx) => (
            <span key={item.step} className="pipeline-strip-item">
              <span className="pipeline-step-num mono">{item.step}</span>
              <span className="pipeline-step-label">{item.label}</span>
              {idx < PIPELINE_STEPS.length - 1 && (
                <span className="pipeline-arrow" aria-hidden="true">→</span>
              )}
            </span>
          ))}
        </a>

        <div className="hero-links">
          <div className="hero-social-row" aria-label="Social and contact links">
            <a
              href="https://github.com/A2p3kt"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-social-link"
              aria-label="GitHub profile"
            >
              <i className="fa-brands fa-github" aria-hidden="true"></i>
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/toluwalase-ayoola"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-social-link"
              aria-label="LinkedIn profile"
            >
              <i className="fa-brands fa-linkedin" aria-hidden="true"></i>
              <span>LinkedIn</span>
            </a>
            <a
              href="mailto:hello@toluwalase.dev"
              className="hero-social-link"
              aria-label="Email Toluwalase"
            >
              <i className="fa-solid fa-envelope" aria-hidden="true"></i>
              <span>hello@toluwalase.dev</span>
            </a>
          </div>

          <div className="hero-cta-row">
            <a href="#featured-projects" className="hero-projects-link">
              See selected projects ↓
            </a>
            <Link to="/projects" className="hero-secondary-link">
              All projects →
            </Link>
          </div>
        </div>
      </div>

      <figure
        className={`hero-photo-wrap ${isPhotoActive ? 'is-active' : ''}`}
        onClick={handlePhotoTap}
        onTouchStart={handlePhotoTap}
      >
        <img
          src="/media/cv.jpg"
          alt="Portrait of Toluwalase"
          className="hero-photo"
          loading="eager"
        />
        <figcaption className="hero-photo-caption">yeah, that is what I look like</figcaption>
      </figure>
    </section>
  );
}
