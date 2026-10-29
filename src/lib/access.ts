import type { Access, FieldAccess } from 'payload';

// §5.1: admins manage everything; editors manage content.
export const anyone: Access = () => true;

export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin';

export const isAdminField: FieldAccess = ({ req: { user } }) => user?.role === 'admin';

export const isAdminOrEditor: Access = ({ req: { user } }) =>
  user?.role === 'admin' || user?.role === 'editor';

// §5: drafts-enabled collections are publicly readable only once published.
export const publishedOrAuthenticated: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } };

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return { id: { equals: user.id } };
};
