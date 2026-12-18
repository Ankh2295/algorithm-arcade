import { useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  ChevronRight,
  Code2,
  Compass,
  Github,
  Keyboard,
  MousePointer2,
  Route,
  Sparkles,
  Trophy,
  WandSparkles,
} from 'lucide-react';
import { PathfindingLab } from './labs/PathfindingLab';
import { SortingLab } from './labs/SortingLab';
import { DailyLab } from './labs/DailyLab';

const source = 'https://github.com/Ankh2295/algorithm-arcade';
const tabs = [
  {
    id: 'pathfinding',
    name: 'Pathfinding Arena',
    subtitle: 'Find a better way',
    icon: Route,
    number: '01',
  },
  {
    id: 'sorting',
    name: 'Sorting Studio',
    subtitle: 'Make sense of the chaos',
    icon: ArrowDown,
    number: '02',
  },
  {
    id: 'daily',
    name: 'Daily Challenge',
    subtitle: 'A little practice, every day',
    icon: Trophy,
    number: '03',
  },
] as const;
type Tab = (typeof tabs)[number]['id'];

function HeroGraph() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="graph-topline">
        <span>
          <i /> A MOMENT OF CLARITY
        </span>
        <Braces size={15} />
      </div>
      <svg viewBox="0 0 400 180" fill="none">
        <defs>
          <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="#34363f" />
          </pattern>
          <linearGradient
            id="route-gradient"
            x1="30"
            y1="110"
            x2="370"
            y2="65"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#b5a0fc" />
            <stop offset="1" stopColor="#d0f288" />
          </linearGradient>
        </defs>
        <rect width="400" height="180" fill="url(#dots)" />
        <g stroke="#3b3d48" strokeWidth="1.5">
          <path d="M35 105L105 40L190 95L275 35L365 65M35 105L115 145L190 95L275 140L365 65M105 40L115 145M275 35L275 140M105 40L275 35" />
        </g>
        <path
          className="hero-route"
          d="M35 105L105 40L190 95L275 35L365 65"
          stroke="url(#route-gradient)"
          strokeWidth="2.5"
        />
        {[
          { x: 35, y: 105 },
          { x: 105, y: 40 },
          { x: 190, y: 95 },
          { x: 275, y: 35 },
          { x: 365, y: 65 },
        ].map(({ x, y }, index) => (
          <g key={index}>
            <circle
              cx={x}
              cy={y}
              r="12"
              fill="#1c1e24"
              stroke={index === 4 ? '#d0f288' : '#b5a0fc'}
              strokeWidth="1.5"
            />
            <circle cx={x} cy={y} r="3" fill={index === 4 ? '#d0f288' : '#b5a0fc'} />
          </g>
        ))}
        <circle cx="115" cy="145" r="8" fill="#1c1e24" stroke="#525460" />
        <circle cx="275" cy="140" r="8" fill="#1c1e24" stroke="#525460" />
        <text x="20" y="136" fill="#acacb9" fontSize="10" fontFamily="monospace">
          start
        </text>
        <text x="350" y="98" fill="#c8e99a" fontSize="10" fontFamily="monospace">
          found it.
        </text>
      </svg>
      <div className="graph-bottomline">
        <code>curiosity → exploration → understanding</code>
        <span>
          <Check size={12} /> path found
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('pathfinding');
  const tabList = useRef<HTMLDivElement>(null);
  const navigateTabs = (event: KeyboardEvent, index: number) => {
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : event.key === 'ArrowLeft'
          ? (index + tabs.length - 1) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? tabs.length - 1
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setTab(tabs[next].id);
    tabList.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <>
      <a className="skip-link" href="#playground">
        Skip to playground
      </a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Algorithm Arcade home">
          <span className="brand-mark">
            <Braces size={23} />
          </span>
          <span>
            algorithm
            <span className="brand-second">
              arcade<span className="brand-dot">.</span>
            </span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a className="nav-active" href="#playground">
            The playground
          </a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <a className="source-link" href={source} target="_blank" rel="noreferrer">
          <Github size={16} />
          <span>View source</span>
          <ArrowUpRight size={13} />
        </a>
      </header>
      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span className="green-dot" /> LESS THEORY. MORE “OH, I GET IT.”
            </div>
            <h1 id="hero-title">
              Algorithms,
              <br />
              made <span>playable.</span>
              <span className="heading-period">✳</span>
            </h1>
            <p>
              Draw a maze. Race an algorithm. Follow your curiosity.
              <br className="desktop-break" /> A hands-on playground for the ideas that power our
              world.
            </p>
            <a className="hero-cta" href="#playground">
              Let’s figure it out <ArrowRight size={16} />
            </a>
          </div>
          <div className="hero-right">
            <span className="version-badge">
              <Sparkles size={12} /> BUILT FOR YOUR INNER EXPLORER
            </span>
            <HeroGraph />
            <div className="hero-details">
              <span>
                <Compass size={13} /> Three ways to explore
              </span>
              <span>
                <Code2 size={13} /> Open source. Always curious.
              </span>
            </div>
          </div>
        </section>

        <section id="playground" className="playground" aria-label="Interactive playground">
          <div className="section-intro">
            <span className="eyebrow">PICK YOUR PLAYGROUND</span>
            <span>
              No installs. No sign-ups. Just jump in.
              <ArrowDown size={13} />
            </span>
          </div>
          <div ref={tabList} className="lab-tabs" role="tablist" aria-label="Choose a lab">
            {tabs.map(({ id, name, subtitle, icon: Icon, number }, index) => (
              <button
                key={id}
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                onKeyDown={(event) => navigateTabs(event, index)}
                onClick={() => setTab(id)}
              >
                <span className="tab-icon">
                  <Icon size={21} />
                </span>
                <span className="tab-copy">
                  <strong>{name}</strong>
                  <small>{subtitle}</small>
                </span>
                <span className="tab-number">{number}</span>
                <ChevronRight className="tab-arrow" size={17} />
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id={`panel-${tab}`}
            aria-labelledby={`tab-${tab}`}
            tabIndex={0}
            key={tab}
            className="lab-panel"
          >
            {tab === 'pathfinding' ? (
              <PathfindingLab />
            ) : tab === 'sorting' ? (
              <SortingLab />
            ) : (
              <DailyLab />
            )}
          </div>
        </section>

        <section id="how-it-works" className="how-it-works">
          <div className="how-heading">
            <span className="eyebrow">BUILT FOR THE “WHAT IF?”</span>
            <h2>Understanding starts with a little messing around.</h2>
            <p>No prerequisites. No perfect answers. Just a willingness to try.</p>
          </div>
          <div className="how-cards">
            <article>
              <span className="how-icon">
                <MousePointer2 size={20} />
              </span>
              <span className="how-number">01</span>
              <h3>Make it your own</h3>
              <p>Draw walls, shuffle the numbers, change the rules. You set the starting point.</p>
            </article>
            <article>
              <span className="how-icon">
                <WandSparkles size={20} />
              </span>
              <span className="how-number">02</span>
              <h3>Watch the idea unfold</h3>
              <p>
                Play, pause, or take it one step at a time. See the decisions behind the result.
              </p>
            </article>
            <article>
              <span className="how-icon">
                <Sparkles size={20} />
              </span>
              <span className="how-number">03</span>
              <h3>Find your “aha” moment</h3>
              <p>Try a different approach. Compare the trade-offs. That’s where it clicks.</p>
            </article>
          </div>
        </section>
        <div className="bottom-note">
          <Keyboard size={15} />
          <span>Keyboard friendly. Privacy minded. Made for learning by doing.</span>
        </div>
      </main>
      <footer className="site-footer">
        <a className="footer-brand" href="#top">
          <Braces size={17} /> algorithm arcade.
        </a>
        <span>A small playground for big ideas.</span>
        <a href={source} target="_blank" rel="noreferrer">
          Explore the code <ArrowUpRight size={13} />
        </a>
      </footer>
    </>
  );
}
