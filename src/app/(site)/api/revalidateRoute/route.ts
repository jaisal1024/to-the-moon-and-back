import { revalidatePath } from 'next/cache';
import { env } from 'src/env.schema';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const secret = req.headers.get('secret');
    // An unset secret refuses every request: a blank header must never match a blank variable.
    if (!env.REVALIDATE_SECRET || secret !== env.REVALIDATE_SECRET) {
      console.warn('Invalid token');
      return new Response(JSON.stringify({ message: 'Invalid token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const route = req.headers.get('route');
    if (!route || typeof route !== 'string') {
      console.warn('No route provided or incorrect type');
      return new Response(JSON.stringify({ message: 'No route provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    console.log(`Updating ${route} route...`);
    revalidatePath(route);

    return new Response(JSON.stringify({ message: `Revalidated ${route}` }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: unknown) {
    console.error(err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
