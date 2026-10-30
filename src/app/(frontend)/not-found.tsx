import { NotFoundContent } from '@/components/sections/shared/NotFoundContent';

// Handles notFound() inside (frontend). Unmatched URLs are handled by app/global-not-found.tsx.
export default function NotFound() {
  return <NotFoundContent />;
}
