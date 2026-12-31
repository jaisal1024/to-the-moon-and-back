import type { CollectionConfig } from 'payload';

import { blockAnonymousSignup } from './hooks/blockAnonymousSignup';

// Admin accounts for /admin. Email and password fields are added by `auth`.
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    // Vercel serves only HTTPS; local development is plain HTTP.
    cookies: { sameSite: 'Lax', secure: Boolean(process.env.VERCEL) },
  },
  fields: [],
  hooks: {
    beforeOperation: [blockAnonymousSignup],
  },
};
