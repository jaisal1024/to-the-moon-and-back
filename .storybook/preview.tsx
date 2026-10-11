import 'src/styles/globals.css';

import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { type ReactNode, useEffect } from 'react';

// The site switches theme with data-theme on <html> (see src/app/(site)/Providers.tsx); the toolbar does the same here.
function ThemeAttribute({ theme, children }: { theme: 'light' | 'dark'; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  return children;
}

const withTheme: Decorator = (Story, context) => (
  <ThemeAttribute theme={context.globals.theme === 'dark' ? 'dark' : 'light'}>
    <Story />
  </ThemeAttribute>
);

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Site theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    // The two sizes the site-design skill reviews at, plus the 720px breakpoint.
    viewport: {
      options: {
        phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' } },
        breakpoint: { name: 'Breakpoint 720', styles: { width: '720px', height: '1024px' } },
        desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' } },
      },
    },
    a11y: { test: 'todo' },
  },
};

export default preview;
