import dynamic from "next/dynamic";
import HeroScrollVideo from "@/components/home/HeroScrollVideo";
import ManifestoSection from "@/components/home/ManifestoSection";

/**
 * Everything below the second viewport is code-split. The hero and the
 * manifesto ship in the initial bundle because they are what the user sees
 * first; the rest streams in as the document scrolls.
 *
 * Each placeholder reserves the exact height its section occupies, so the
 * page never reflows when a chunk lands (CLS stays at 0).
 */
const PhilosophySection = dynamic(
  () => import("@/components/home/PhilosophySection"),
  { loading: () => <SectionSkeleton className="min-h-[100vh] bg-bone" /> }
);
const FeaturedProjects = dynamic(
  () => import("@/components/home/FeaturedProjects"),
  { loading: () => <SectionSkeleton className="h-[400vh] bg-ink-deep" /> }
);
const PixelTrailSection = dynamic(
  () => import("@/components/home/PixelTrailSection"),
  { loading: () => <SectionSkeleton className="min-h-[88svh] bg-ink-deep" /> }
);
const NumbersSection = dynamic(
  () => import("@/components/home/NumbersSection"),
  { loading: () => <SectionSkeleton className="min-h-[100vh] bg-bone" /> }
);
const TestimonialsSection = dynamic(
  () => import("@/components/home/TestimonialsSection"),
  { loading: () => <SectionSkeleton className="min-h-[100vh] bg-ink-deep" /> }
);
const StatementSection = dynamic(
  () => import("@/components/home/StatementSection"),
  { loading: () => <SectionSkeleton className="min-h-[86svh] bg-ink-deep" /> }
);
const ContactCTA = dynamic(() => import("@/components/home/ContactCTA"), {
  loading: () => <SectionSkeleton className="min-h-[100vh] bg-bone" />,
});

function SectionSkeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={className} />;
}

export default function HomePage() {
  return (
    <>
      <HeroScrollVideo
        src="/videos/hero.mp4"
        mobileSrc="/videos/hero-mobile.mp4"
        poster="/images/hero-poster.jpg"
      />
      <ManifestoSection />
      <PhilosophySection />
      <FeaturedProjects />
      <PixelTrailSection />
      <NumbersSection />
      <TestimonialsSection />
      <StatementSection />
      <ContactCTA />
    </>
  );
}
