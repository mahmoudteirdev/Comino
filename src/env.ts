import 'server-only';

/* Server environment, validated once at module load.

   A missing connection string should break the build, not the first request
   that touches the database. `server-only` makes importing this from a client
   component a build error rather than a leaked secret. */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        `Copy .env.example to .env.local and fill it in.`
    );
  }
  return value;
}

export const env = {
  DATABASE_URL: required('DATABASE_URL'),
  /* Auth.js signs session tokens with this. A missing secret must fail the
     build, not leak an unsigned session at runtime. */
  AUTH_SECRET: required('AUTH_SECRET'),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
} as const;

export const isProduction = env.NODE_ENV === 'production';
