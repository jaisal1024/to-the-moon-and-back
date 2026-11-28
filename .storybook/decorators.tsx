import type { Decorator } from '@storybook/nextjs-vite';
import { clsx } from 'clsx';
import { Geist } from 'next/font/google';
import shell from 'src/components/site/site.module.css';
import SitePage from 'src/components/site/SitePage';

// Same font options as SitePage, for stories that need the tokens without the top bar and footer.
const geist = Geist({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-geist',
});

/** The bare `.site` wrapper: tokens, font and paper, nothing else. For shell parts and foundations. */
export const withSite: Decorator = (Story) => (
  <div className={clsx(geist.variable, shell.site)}>
    <Story />
  </div>
);

/** The real page frame, as `page.tsx` renders it: top bar, `<main>`, footer. For page components. */
export const withSitePage: Decorator = (Story) => (
  <SitePage>
    <Story />
  </SitePage>
);
