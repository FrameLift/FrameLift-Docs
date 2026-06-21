import React from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

const sections = [
  {
    title: '🎬 User Guide',
    to: '/user-guide/installation',
    description: (
      <>
        Install and use the player: open files and network streams, switch audio
        and subtitle tracks, and configure everything from the Settings menu.
      </>
    ),
  },
  {
    title: '🔧 Building from Source',
    to: '/building/prerequisites',
    description: (
      <>
        Configure and build with CMake — including lean builds that compile out
        built-in modules via <code>FRAMELIFT_MODULE_*</code> options.
      </>
    ),
  },
  {
    title: '🧩 Architecture',
    to: '/architecture/overview',
    description: (
      <>
        The package / module / feature model, the host&nbsp;&harr;&nbsp;plugin
        binary ABI, the built-in modules, and the bundled plugins.
      </>
    ),
  },
  {
    title: '⚙️ Configuration Reference',
    to: '/config-reference/packages-ini',
    description: (
      <>
        The on-disk files and the command line: <code>packages.ini</code> module
        toggles, <code>settings.ini</code> sections, and CLI usage.
      </>
    ),
  },
  {
    title: '📦 Plugin SDK',
    to: '/sdk/intro',
    description: (
      <>
        Write your own feature as a runtime-loaded plugin against the
        dependency-free SDK — guides plus the full API reference.
      </>
    ),
  },
];

function Section({title, to, description}) {
  return (
    <div className={clsx('col col--4', styles.feature)}>
      <h3>
        <Link to={to}>{title}</Link>
      </h3>
      <p>{description}</p>
    </div>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      description="An extensible video player where every feature is a runtime-loaded plugin.">
      <header className={clsx('hero hero--primary', styles.heroBanner)}>
        <div className="container">
          <h1 className="hero__title">{siteConfig.title}</h1>
          <p className="hero__subtitle">{siteConfig.tagline}</p>
          <div className={styles.buttons}>
            <Link
              className="button button--secondary button--lg"
              to="/intro">
              Read the docs →
            </Link>
            <Link
              className="button button--secondary button--lg"
              to="/sdk/getting-started/your-first-plugin"
              style={{marginLeft: '0.75rem'}}>
              Build a plugin
            </Link>
          </div>
        </div>
      </header>
      <main>
        {sections && sections.length > 0 && (
          <section className={styles.features}>
            <div className="container">
              <div className="row">
                {sections.map((props, idx) => (
                  <Section key={idx} {...props} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
