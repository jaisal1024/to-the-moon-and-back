import { clsx } from 'clsx';
import Link from 'next/link';
import type { SitePhoto } from 'src/cms/sitePhotos';
import Photo from 'src/components/site/Photo';
import shell from 'src/components/site/site.module.css';
import SitePage from 'src/components/site/SitePage';

import styles from './notFound.module.css';

// The /about hero, reduced: one line, one way home, one matted photo, the number at the bottom.
export default function NotFoundView({ photo }: { photo: SitePhoto | null }) {
  return (
    <SitePage>
      <section className={styles.hero}>
        <div className={styles.lines}>
          <p>Page Not Found</p>
          <p>
            <Link className={clsx(shell.u, styles.home)} href="/">
              Collections <span className={styles.arrow}>→</span>
            </Link>
          </p>
        </div>
        {photo && (
          <div className={clsx(shell.frame, styles.frame)}>
            <div className={shell.inner}>
              <Photo photo={photo} alt={photo.alt} sizes="(max-width: 720px) 80vw, 27vw" />
            </div>
          </div>
        )}
        <h1 data-testid="not-found-heading">404</h1>
      </section>
    </SitePage>
  );
}
