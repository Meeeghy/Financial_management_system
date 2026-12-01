import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { Ban, Clock, Laptop, LockKeyhole, LockKeyholeOpen, Moon, Paperclip, Radio, ShieldCheck, Smartphone, Sun } from 'lucide-react';
import Reveal from './Reveal';

const features = [
  ['signal', Radio, null, 'Real-time updates', 'See new records as your team submits them.'],
  ['shield', ShieldCheck, null, 'Role-based access', 'Give each role the access it needs.'],
  ['clip', Paperclip, null, 'Receipt proof', 'Attach a receipt photo to an expense.'],
  ['lock', LockKeyhole, LockKeyholeOpen, 'Project locking', 'Stop a project accepting changes.'],
  ['clock', Clock, null, '24-hour edit window', 'Workers can correct their own records.'],
  ['ban', Ban, null, 'Per-project blocking', 'Block access to an individual project.'],
  ['theme', Sun, Moon, 'Dark and light mode', 'Switch to the theme you prefer.'],
  ['device', Laptop, Smartphone, 'Works on any device', 'Open projects on desktop or mobile.'],
];

export default function Features() {
  const section = useRef(null);
  const visible = useInView(section, { amount: 'some' });

  return (
    <section id="features" className="landing-shell landing-section" aria-labelledby="landing-features-title" ref={section}>
      <Reveal><h2 id="landing-features-title">Features</h2></Reveal>
      <ul className="landing-features" data-playing={visible}>
        {features.map(([animation, Icon, OtherIcon, title, copy], index) => (
          <Reveal as="li" key={title} delay={(index % 4) * 0.06}>
            <div className="landing-feature-tile">
              <span className={`landing-feature-icon is-${animation}`} aria-hidden="true">
                <Icon size={28} />{OtherIcon && <OtherIcon size={28} />}
              </span>
              <h3>{title}</h3><p>{copy}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
