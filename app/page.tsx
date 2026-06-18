import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Capabilities } from "@/components/Capabilities";
import { Work } from "@/components/Work";
import { Timeline } from "@/components/Timeline";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Capabilities />
        <Work />
        <Timeline />
        <Contact />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8 sm:px-8">
          <span className="font-mono text-xs text-graphite-dim">
            © 2026 Mahpara Nawaz
          </span>
          <span className="font-mono text-xs text-graphite-dim">
            Lahore, PK · open to work
          </span>
        </div>
      </footer>
    </>
  );
}
