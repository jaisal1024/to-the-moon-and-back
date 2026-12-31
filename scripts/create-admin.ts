/**
 * Creates or updates an admin account through the Local API.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... pnpm run create-admin
 *   pnpm run create-admin --email you@example.com   (password still from ADMIN_PASSWORD)
 *
 * Deployed sites block the public first-user signup, so run this against a new
 * database before its first deploy. Re-running updates the password.
 */
import config from '@payload-config';
import { Command, Option } from 'commander';
import { getPayload } from 'payload';
import { env } from 'src/env.schema';

type Options = { email: string; password: string };

const program = new Command()
  .name('create-admin')
  .description('Create an admin account, or update its password, through the Local API.')
  .addOption(
    new Option('--email <email>', 'admin email (or ADMIN_EMAIL)').default(env.ADMIN_EMAIL).makeOptionMandatory(),
  )
  .addOption(
    // Prefer the variable: a flag value stays in shell history.
    new Option('--password <password>', 'admin password (or ADMIN_PASSWORD)')
      .default(env.ADMIN_PASSWORD, 'hidden')
      .makeOptionMandatory(),
  )
  .action(async ({ email, password }: Options) => {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 });
    if (docs[0]) {
      await payload.update({ collection: 'users', id: docs[0].id, data: { password } });
      console.log(`Updated password for ${email}.`);
    } else {
      await payload.create({ collection: 'users', data: { email, password } });
      console.log(`Created admin ${email}.`);
    }
  });

// A failure rejects here; `payload run` prints it and exits 1.
await program.parseAsync();
process.exit(0);
