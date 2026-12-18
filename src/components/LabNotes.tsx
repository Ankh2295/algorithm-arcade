import { ArrowUpRight, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  name: string;
  badge: string;
  description: string;
  time: string;
  space: string;
  code: string[];
  tip: ReactNode;
  children?: ReactNode;
}

export function LabNotes({
  eyebrow = 'UNDER THE HOOD',
  name,
  badge,
  description,
  time,
  space,
  code,
  tip,
  children,
}: Props) {
  return (
    <aside className="lab-notes">
      <section className="notes-main">
        <div className="eyebrow">{eyebrow}</div>
        <div className="notes-heading">
          <h3>{name}</h3>
          <span className="small-badge">{badge}</span>
        </div>
        <p>{description}</p>
        <div className="complexity">
          <div>
            <span>TIME COMPLEXITY</span>
            <code>{time}</code>
          </div>
          <div>
            <span>SPACE</span>
            <code>{space}</code>
          </div>
        </div>
        <div className="code-heading">
          <span>THE IDEA, IN CODE</span>
          <span>PSEUDOCODE</span>
        </div>
        <pre className="code-preview">
          {code.map((line, index) => (
            <div key={index}>
              <span className="line-number" aria-hidden="true">
                {index + 1}
              </span>
              <code>{line || ' '}</code>
            </div>
          ))}
        </pre>
        {children}
      </section>
      <section className="tip-card">
        <Lightbulb size={18} />
        <div>
          <h4>A little experiment</h4>
          <p>{tip}</p>
        </div>
        <ArrowUpRight size={16} className="tip-arrow" aria-hidden="true" />
      </section>
    </aside>
  );
}
