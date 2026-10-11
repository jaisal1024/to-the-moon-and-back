import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from './route';

const env = vi.hoisted(() => ({ REVALIDATE_SECRET: undefined as string | undefined }));
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock('src/env.schema', () => ({ env }));
vi.mock('next/cache', () => ({ revalidatePath }));

const post = (headers: Record<string, string>) =>
  POST(new Request('http://localhost/api/revalidateRoute', { method: 'POST', headers }));

describe('POST /api/revalidateRoute', () => {
  beforeEach(() => {
    revalidatePath.mockClear();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('refuses every request when no secret is configured, including an empty header', async () => {
    env.REVALIDATE_SECRET = undefined;
    expect((await post({ secret: '', route: '/' })).status).toBe(401);
    expect((await post({ route: '/' })).status).toBe(401);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('refuses a wrong secret', async () => {
    env.REVALIDATE_SECRET = 'right';
    expect((await post({ secret: 'wrong', route: '/' })).status).toBe(401);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('asks for a route once the secret matches', async () => {
    env.REVALIDATE_SECRET = 'right';
    expect((await post({ secret: 'right' })).status).toBe(400);
  });

  it('revalidates the route when the secret matches', async () => {
    env.REVALIDATE_SECRET = 'right';
    const response = await post({ secret: 'right', route: '/blog' });
    expect(response.status).toBe(200);
    expect(revalidatePath).toHaveBeenCalledWith('/blog');
  });
});
