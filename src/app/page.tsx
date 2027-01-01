import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ChartNoAxesCombined,
  Clapperboard,
  Eye,
  GraduationCap,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  Mouse,
  PanelsTopLeft,
  Phone,
  Play,
  Plus,
  ScanEye,
  Sparkles,
  Users,
  Wallet,
  Download,
} from "lucide-react";
import {
  about,
  practices,
  copy,
  degree,
  jobs,
  metrics,
  skills,
} from "@/data/content";
import {
  emailLink,
  external,
  person,
  phoneLink,
  whatsapp,
} from "@/data/identity";
import { projects } from "@/data/catalog";
import { creatives, media } from "@/data/media";
import { Monogram, LinkedIn } from "@/components/Marks";
import { Header, Role, Motion } from "@/components/Motion";
import Accent from "@/components/Accent";
import Work from "@/components/Work";
import CaseStudy from "@/components/CaseStudy";
import { Technical, Lab } from "@/components/Videos";
import { Courses, ToolBelt } from "@/components/More";
import { ContactForm, CopyEmail } from "@/components/Contact";
import { siteUrl } from "./site";

// Refresh the server-rendered copyright year on long-lived deployments.
export const revalidate = 86400;

function Title({ label, title }: { label: string; title: string }) {
  return (
    <>
      <p className="eyebrow">{label}</p>
      <h2>
        {title.endsWith(".") ? (
          <>
            {title.slice(0, -1)}
            <span>.</span>
          </>
        ) : (
          title
        )}
      </h2>
    </>
  );
}
function Hero() {
  return (
    <section id="home" aria-label="Introduction">
      <div className="hero-inner frame">
        <div className="hero-text">
          <p className="eyebrow">Digital Marketing Portfolio</p>
          <h1 aria-label={person.name}>
            {person.name.split(" ").map((word) => (
              <span key={word} className="name-line" aria-hidden>
                {[...word].map((char, i) => (
                  <span className="name-letter" key={i}>
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <Role />
          <p className="intro">{copy.hero}</p>
          <div className="cta-row flex flex-wrap">
            <a className="cta primary" href="#work">
              Explore My Work <ArrowUpRight size={21} />
            </a>
            <a className="cta secondary" href="#videos">
              <Play size={17} fill="currentColor" /> Watch Videos
            </a>
            {person.cv && (
              <a className="cta secondary" download href={person.cv}>
                Download CV <Download />
              </a>
            )}
          </div>
          <div className="hero-social flex items-center">
            <LinkedIn />
            <a className="social" aria-label="Email" href={emailLink}>
              <Mail size={20} />
            </a>
            <span className="location">
              <MapPin size={17} />
              {person.location}
            </span>
          </div>
        </div>
        <div className="scene">
          <div className="aura" aria-hidden />
          <div className="ribbon" aria-hidden />
          <Accent />
          {media.portrait && (
            <div className="portrait">
              <div
                className="edge"
                style={{ maskImage: "url(" + media.portrait.src + ")" }}
                aria-hidden
              />
              <img
                {...media.portrait}
                fetchPriority="high"
                crossOrigin="anonymous"
                alt={person.name + " in a black blazer and white shirt"}
              />
            </div>
          )}
          <a href="#videos" className="video-badge">
            <span className="badge-play">
              <Play fill="currentColor" size={18} />
            </span>
            <span>
              <strong>{projects.length}</strong> Technical Videos
            </span>
            <ArrowUpRight size={17} />
          </a>
        </div>
        <a className="scroll" href="#about">
          <Mouse size={19} /> Scroll to explore <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
export default function Page() {
  const structured = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    jobTitle: person.title,
    description: person.intro,
    url: siteUrl,
    homeLocation: { "@type": "Place", name: person.location },
    sameAs: [person.linkedin, person.qa],
    image: siteUrl && media.portrait ? siteUrl + media.portrait.src : undefined,
    affiliation: { "@type": "CollegeOrUniversity", name: person.university },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structured).replaceAll("<", "\\u003c"),
        }}
      />
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <Motion />
      <main id="main">
        <Hero />
        <section id="about" className="block-section">
          <div className="frame split">
            <div>
              <Title label="About" title="Where Creativity Meets Technology." />
              {about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="practices">
              {practices.map(([title, desc], i) => {
                const Icon = [
                  PanelsTopLeft,
                  ChartNoAxesCombined,
                  Sparkles,
                  Clapperboard,
                ][i];
                return (
                  <article key={title} className="glass tilt">
                    <Icon />
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section id="experience" className="block-section">
          <div className="frame">
            <Title label="Career timeline" title="Professional Experience" />
            <div className="timeline">
              <div className="spine" />
              {jobs.map((job) => (
                <article key={job.company} className="job">
                  <div>
                    <span className="tag">{job.dates}</span>
                    <h3>{job.company}</h3>
                  </div>
                  <div>
                    <h4>{job.title}</h4>
                    <p className="team">{job.team}</p>
                    <p>{job.summary}</p>
                    <details>
                      <summary>
                        Responsibilities <Plus size={18} />
                      </summary>
                      <ul>
                        {job.duties.map((action) => (
                          <li key={action}>{action}</li>
                        ))}
                      </ul>
                    </details>
                    {job.videos && (
                      <a className="inline-link" href="#videos">
                        Watch Videos <ArrowDown size={17} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <CaseStudy />
        <section id="performance" className="block-section">
          <div className="frame center">
            <Title
              label="Campaign performance"
              title="Combined Campaign Performance"
            />
            <p className="subtitle">
              Fancy Plaza · CeyTech Solutions · Team results
            </p>
            <div className="stats">
              {metrics.map(([title, n], i) => {
                const Icon = [
                  Megaphone,
                  MessagesSquare,
                  Wallet,
                  Eye,
                  Users,
                  ScanEye,
                ][i];
                return (
                  <div key={title} className="glass tilt">
                    <Icon />
                    <strong className="gradient">
                      <span aria-hidden data-figure={n}>
                        {n}
                      </span>
                      <span className="sr-only">{n}</span>
                    </strong>
                    <p>{title}</p>
                  </div>
                );
              })}
            </div>
            <p className="note">
              Reach is summed across campaigns and may count the same person
              more than once.
            </p>
          </div>
        </section>
        <section id="work" className="block-section center">
          <div className="frame">
            <Title
              label="Selected Creative Work"
              title="Ideas Brought to Life."
            />
            <p className="subtitle">
              Fancy Plaza — Social Media &amp; Product Advertising
            </p>
          </div>
          {creatives.length > 0 && <Work />}
        </section>
        <section id="ai-lab" className="block-section">
          <div className="frame">
            <Title label="AI Creative Lab" title="Creativity Powered by AI." />
            <p className="lead">{copy.ai}</p>
            <Lab />
          </div>
        </section>
        <section id="videos" className="block-section">
          <div className="frame">
            <Title
              label="Technical Video Portfolio"
              title="Technical Video Production."
            />
            <p className="lead">{copy.videos}</p>
            <Technical />
          </div>
        </section>
        <section id="skills" className="block-section">
          <div className="frame split">
            <div>
              <Title label="Expertise" title="Skills & Expertise" />
            </div>
            <div className="accordions">
              {skills.map(([name, items], i) => (
                <details
                  name="skills"
                  className="glass"
                  key={name}
                  open={i === 0}
                >
                  <summary>
                    <span className="tag">0{i + 1}</span>
                    {name}
                    <Plus />
                  </summary>
                  <ul>
                    {items.split(" · ").map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section id="tools" className="block-section">
          <div className="frame">
            <Title label="Tools & Technologies" title="Tools I Work With." />
            <ToolBelt />
          </div>
        </section>
        <section id="education" className="block-section">
          <div className="frame">
            <Title label="Learning" title="Education & Certifications" />
            <div className="split">
              <article className="degree">
                <GraduationCap />
                <h3>{degree.title}</h3>
                <p>{person.university} · Undergraduate</p>
                <p>Coursework: {degree.coursework}</p>
              </article>
              <Courses />
            </div>
          </div>
        </section>
        <section id="contact" className="block-section">
          <div className="frame split">
            <div>
              <Title label="Contact" title="Let’s Create Something Amazing." />
              <p className="lead">{copy.contact}</p>
              <address>
                <div className="email-line">
                  <a href={emailLink}>
                    <Mail />
                    {person.email}
                  </a>
                  <CopyEmail />
                </div>
                <a href={phoneLink}>
                  <Phone />
                  {person.phone}
                </a>
                <p>
                  <MapPin />
                  {person.location}
                </p>
                <div className="contact-links">
                  <a {...external} href={person.linkedin}>
                    LinkedIn <ArrowUpRight />
                  </a>
                  <a {...external} href={whatsapp}>
                    <MessageCircle /> WhatsApp
                  </a>
                </div>
                <a {...external} href={person.qa} className="inline-link">
                  View QA Portfolio <ArrowUpRight />
                </a>
              </address>
            </div>
            <ContactForm
              configured={
                !!(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL)
              }
            />
          </div>
        </section>
      </main>
      <footer>
        <div className="frame">
          <div className="foot-top">
            <a href="#home">
              <Monogram />
              <strong>{person.name}</strong>
            </a>
            <p>{copy.tagline}</p>
          </div>
          <div className="foot-links">
            <p>“{copy.quote}”</p>
            <div>
              <a {...external} href={person.linkedin}>
                LinkedIn
              </a>
              <a href={emailLink}>Email</a>
              <a {...external} href={person.qa}>
                View QA Portfolio
              </a>
            </div>
          </div>
          <div className="foot-bottom">
            <span>
              © {new Date().getFullYear()} {person.name}
            </span>
            <a href="#home">
              Back to Top <ArrowUp size={16} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

