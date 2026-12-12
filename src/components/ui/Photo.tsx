/* Re-exports the client Photo component and the isomorphic img() resolver so
   both Server Components and Client Components can import from `@/components/ui/Photo`. */

export { Photo } from './PhotoClient';
export { img } from '@/lib/media';
