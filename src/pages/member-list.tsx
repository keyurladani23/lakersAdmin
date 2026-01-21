import { Helmet } from 'react-helmet-async';

import { MemberListView } from 'src/sections/member-list/member-list-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Member List</title>
      </Helmet>

      <MemberListView />
    </>
  );
}
