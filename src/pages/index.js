import React from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

const features = [
  {
    title: 'Dependency-free',
    description: (
      <>
        Build a plugin with nothing but a C++23 compiler and CMake. No imgui,
        spdlog, stb, or JSON libraries — none of those types cross the
        host&nbsp;&harr;&nbsp;plugin boundary.
      </>
    ),
  },
  {
    title: 'Toolchain-independent',
    description: (
      <>
        A COM-like binary ABI of pure abstract interfaces and POD signatures
        means a plugin built with any compatible Windows compiler loads into the
        host regardless of how the host was built.
      </>
    ),
  },
  {
    title: 'Versioned & safe',
    description: (
      <>
        Every plugin compiles in an ABI version. The host checks it before
        touching a vtable and refuses a mismatch, so an out-of-date plugin fails
        loudly instead of corrupting memory.
      </>
    ),
  },
];

function Feature({title, description}) {
  return (
    <div className={clsx('col col--4', styles.feature)}>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="Build runtime plugins for the FrameLift video player">
      <header className={clsx('hero hero--primary', styles.heroBanner)}>
        <div className="container">
          <h1 className="hero__title">{siteConfig.title}</h1>
          <p className="hero__subtitle">{siteConfig.tagline}</p>
          <div className={styles.buttons}>
            <Link
              className="button button--secondary button--lg"
              to="/getting-started/your-first-plugin">
              Build your first plugin →
            </Link>
          </div>
        </div>
      </header>
      <main>
        {features && features.length > 0 && (
          <section className={styles.features}>
            <div className="container">
              <div className="row">
                {features.map((props, idx) => (
                  <Feature key={idx} {...props} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
