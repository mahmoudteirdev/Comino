import type { DefaultSession } from 'next-auth';

/* The session and token carry the stable claims the app authorizes on — the
   user's id and platform role — nothing mutable. */
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession['user'];
  }

  interface User {
    role: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
  }
}
