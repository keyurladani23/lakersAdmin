import { Helmet } from 'react-helmet-async';

import { PrimaryMemberUpdateView } from 'src/sections/primary-member-update/primary-member-update-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Primary Member Update</title>
      </Helmet>

      <PrimaryMemberUpdateView />
    </>
  );
}
