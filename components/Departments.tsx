
import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const departments = [
  {
    title: "Fußball",
    image: "/bilder/fussball.jpg",
    tag: "Aktiv",
    link: "https://www.skv-rutesheim-fussball.de"
  },
  {
    title: "Turnen & Schwimmen",
    image: "/bilder/turnen.jpg",
    tag: "Vielseitig",
    // Die Turnabteilung betreibt ihre Seiten selbst (eigene Domain).
    link: "https://skv-rutesheim-turnen.de/index.php"
  },
  {
    title: "Handball",
    image: "/handball.jpg",
    tag: "Dynamik",
    link: "/handball",
    internal: true,
    route: "handball"
  },
  {
    title: "Volleyball",
    image: "/volleyball.jpg",
    tag: "Teamgeist",
    // Eigenständige statische Seite (public/skv-rutesheim-volleyball), beim Build unter /volleyball/ ausgeliefert.
    link: "/volleyball/"
  },
  {
    title: "Rad",
    image: "/rad-kachel.jpg",
    tag: "Outdoor",
    link: "/rad",
    internal: true,
    route: "rad"
  },
  {
    title: "Tischtennis",
    image: "/bilder/tischtennis.jpg",
    tag: "Präzision",
    link: "https://www.ttrutesheim.de/"
  },
  {
    title: "Sänger",
    image: "/saenger.jpg",
    tag: "Kultur",
    link: "/saenger",
    internal: true,
    route: "saenger"
  },
  {
    title: "Sportabzeichen",
    image: "/sportabzeichen.jpg",
    tag: "Fitness",
    link: "/sportabzeichen",
    internal: true,
    route: "sportabzeichen"
  }
];

interface DepartmentsProps {
  onNavigateHandball?: () => void;
  onNavigateRad?: () => void;
  onNavigateSaenger?: () => void;
  onNavigateSportabzeichen?: () => void;
}

export const Departments: React.FC<DepartmentsProps> = ({ onNavigateHandball, onNavigateRad, onNavigateSaenger, onNavigateSportabzeichen }) => {
  const internalRoutes: Record<string, (() => void) | undefined> = {
    handball: onNavigateHandball,
    rad: onNavigateRad,
    saenger: onNavigateSaenger,
    sportabzeichen: onNavigateSportabzeichen,
  };

  return (
    <section id="abteilungen" className="py-20 md:py-32 px-4 md:px-6 bg-white overflow-hidden scroll-mt-20 md:scroll-mt-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 md:mb-20">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 md:mb-6">
            Unsere Abteilungen
          </h2>
          <p className="text-base md:text-xl text-black/50 font-medium max-w-2xl leading-relaxed">
            Für jedes Alter das passende Angebot. Entdecke unsere vielfältigen Sportmöglichkeiten in quadratischem, klarem Design.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
          {departments.map((dept, idx) => (
            <DepartmentCard
              key={idx}
              index={idx}
              {...dept}
              onClick={dept.internal ? internalRoutes[dept.route as string] : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

// Mobil (< 768px) fahren die Kacheln voll sichtbar und in fester Größe von unten ins Bild;
// nur das Foto in der Kachel zoomt dabei leicht.
const MOBILE_QUERY = '(max-width: 767px)';
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isMobile;
};

const DepartmentCard: React.FC<{ title: string; image: string; tag: string; index: number; link?: string; onClick?: () => void }> = ({ title, image, tag, index, link, onClick }) => {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isMobile = useIsMobile();
  // Beides hängt direkt an der Scrollposition (keine zeitgesteuerte Animation, daher kein Sprung).
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollAnimated = isMobile && !prefersReducedMotion;
  // Kachel: gleitet die letzten Pixel nach oben, bis sie ganz im Bild ist.
  const { scrollYProgress: enter } = useScroll({ target: wrapperRef, offset: ['start end', 'end end'] });
  const y = useTransform(enter, [0, 1], [48, 0]);
  // Foto: zoomt von leicht vergrößert auf normal, bis die Kachel in der Bildschirmmitte steht.
  const { scrollYProgress: toCenter } = useScroll({ target: wrapperRef, offset: ['start end', 'center center'] });
  const imageScale = useTransform(toCenter, [0, 1], [1.2, 1]);
  const hasIO = typeof IntersectionObserver !== 'undefined';
  const [isVisible, setIsVisible] = useState(!hasIO || prefersReducedMotion);

  useEffect(() => {
    if (!hasIO || prefersReducedMotion) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);

  const Tag = (link ? 'a' : 'div') as any;
  const linkProps = link
    ? onClick
      // Internal route (e.g. /handball): real href for accessibility/right-click,
      // but intercepted on primary click to navigate within the SPA (no full reload).
      ? { href: link, onClick: (e: React.MouseEvent) => { e.preventDefault(); onClick(); } }
      : { href: link, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return (
    <motion.div ref={wrapperRef} style={{ y: scrollAnimated ? y : 0 }}>
    <Tag
      ref={ref}
      {...linkProps}
      style={isMobile ? { opacity: 1 } : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(48px)',
        transition: prefersReducedMotion ? 'none' : `opacity 1.3s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.08}s, transform 1.5s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.08}s`,
      }}
      className="group relative isolate block aspect-square overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-zinc-100 cursor-pointer shadow-[0_20px_50px_rgba(0,0,0,0.1)] md:hover:-translate-y-2.5 md:hover:scale-[1.02] md:transition-transform md:duration-500"
    >
      <motion.div className="absolute inset-0" style={{ scale: scrollAnimated ? imageScale : 1 }}>
        <img 
          src={image} 
          alt={title} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 md:group-hover:scale-110"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        <div className="mb-3 flex items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 delay-100">
          <span className="text-white/60 text-[10px] font-black uppercase tracking-widest">Mehr erfahren</span>
          <span className="text-[#D4FF6B] text-xl">→</span>
        </div>
        <h3 className="text-3xl md:text-4xl font-black text-white leading-[0.9] tracking-tighter transition-transform duration-500 group-hover:translate-x-1">
          {title}
        </h3>
        <div className="h-[1.5px] w-0 bg-[#D4FF6B] group-hover:w-16 transition-all duration-700 mt-3 rounded-full"></div>
      </div>
    </Tag>
    </motion.div>
  );
};
