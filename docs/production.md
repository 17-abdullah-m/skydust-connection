# Emerald production setup

The original storefront is at `/`, with updated product packaging in its existing photo slots. The earlier `/emerald` links redirect to the original storefront, cart, or corresponding product. Test Preview before promoting a deployment.

## Database and sessions

- Back up the current database and verify a restore before switching production. If the source is SQLite, take a consistent snapshot with the SQLite backup API or CLI `.backup`. Record row counts for users, memberships, companies, orders, and order items.
- Import that snapshot into a persistent Turso/libSQL database. For a brand-new empty database only, apply the SQL files under `prisma/migrations` in order using a migration connection that supports SQLite PRAGMAs. For an existing database, inspect the schema first. If it has the original `User` table, the Google account fields migration adds `googleId` and `image` and permits passwordless accounts. Apply it to a staging copy and run `PRAGMA foreign_key_check` before migrating production. A database already updated through `prisma db push` may have these fields, in which case reconcile migration history before applying any SQL. Compare counts after import before changing the production connection.
- Set `DATABASE_URL` to the database's `libsql://` URL and `DATABASE_AUTH_TOKEN` to its read/write token in Vercel's environment settings. Use a separate database for Preview. The application rejects a local SQLite file on Vercel, where deployment files cannot persist orders or sessions.
- Preserve the existing `AUTH_SECRET` (or `NEXTAUTH_SECRET`) across deployments so existing session and OAuth-state signatures remain valid. If no production secret exists, generate a strong random value and set it in Vercel. Never commit credentials.
- For local development, `npm ci` generates the Prisma client and `npx prisma migrate deploy` can initialize the local SQLite database. The website defaults to `prisma/dev.db` locally.

## Firebase Google signup

- Confirm Google is enabled under **Authentication → Sign-in method** in Firebase project `cloudust-d32d8`.
- In **Authentication → Settings → Authorized domains**, check `skydust-connection-zeta.vercel.app` and add it if absent. Add each hostname where users will actually sign in, including a stable Preview hostname if used. Different Vercel aliases need their own entries. Enable `localhost` explicitly if local Google testing is needed.
- Check that the deployment's public Firebase variables use the web app from `cloudust-d32d8`. The standard auth domain is `cloudust-d32d8.firebaseapp.com`. Deploy again after changing public build-time variables.
- A Firebase `auth/unauthorized-domain` error is raised before SKYDUST opens an account session. A successful Google popup can still be followed by a verification or database failure. Check the server log stage and the deployment's database settings independently.
- Confirm a test account can complete the Google popup and company setup, sign out, sign in again, and place a test order in Preview. Verify the order and account survive a redeploy before promoting. Check the original storefront route after promotion.
