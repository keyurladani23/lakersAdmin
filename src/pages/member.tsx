import { Helmet } from 'react-helmet-async';

import MemberView from 'src/sections/member/member-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Member</title>
      </Helmet>

      <MemberView />
    </>
  );
}
