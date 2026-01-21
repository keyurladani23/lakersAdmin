import { Helmet } from 'react-helmet-async';

import { VillageView } from 'src/sections/village/village-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Village</title>
      </Helmet>

      <VillageView />
    </>
  );
}
