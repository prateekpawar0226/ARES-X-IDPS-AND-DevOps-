import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * useScrollAnimation
 * Automatically observes elements with [data-scroll] attribute
 * and triggers smooth 3D fade / slide-in animations as they enter the viewport.
 */
export function useScrollAnimation() {
  const location = useLocation();

  useEffect(() => {
    const observerCallback: IntersectionObserverCallback = (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Once animated, optionally unobserve if not repeatable
          observer.unobserve(entry.target);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    });

    const elements = document.querySelectorAll(
      '[data-scroll], .kpi-card, .card, .card-glass, .page-header, .mitre-tactic-col'
    );

    elements.forEach((el) => {
      // Add base class if not already present
      if (!el.classList.contains('scroll-element')) {
        el.classList.add('scroll-element');
      }
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [location.pathname]);
}

export default useScrollAnimation;
