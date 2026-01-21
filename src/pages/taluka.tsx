import { Helmet } from 'react-helmet-async';

import { TalukaView } from 'src/sections/taluka/taluka-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Taluka</title>
      </Helmet>

      <TalukaView />
    </>
  );
}
