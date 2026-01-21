import { Helmet } from 'react-helmet-async';

import { AdminView } from 'src/sections/admin/admin-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Admin</title>
      </Helmet>

      <AdminView />
    </>
  );
}
