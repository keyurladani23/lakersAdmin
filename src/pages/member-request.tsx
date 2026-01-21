import { Helmet } from 'react-helmet-async';

import { MemberRequestView } from 'src/sections/member-request/member-request-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Member Request</title>
      </Helmet>

      <MemberRequestView />
    </>
  );
}
