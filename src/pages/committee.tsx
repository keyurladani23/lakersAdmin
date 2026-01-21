import { Helmet } from 'react-helmet-async';

import { CommitteeView } from 'src/sections/committee/committee-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Committee</title>
      </Helmet>

      <CommitteeView />
    </>
  );
}
