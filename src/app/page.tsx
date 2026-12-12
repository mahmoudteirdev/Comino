import { redirect } from 'next/navigation';
import { routes } from '@/lib/routes';

/* The prototype opened straight onto Discover for a signed-in user. The
   marketing landing screen is a separate route. */
export default function RootPage() {
  redirect(routes.discover);
}
