import { Helmet } from 'react-helmet-async';

import { AdvertisementView } from 'src/sections/advertisement/advertisement-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Advertisement `}</title>
      </Helmet>

      <AdvertisementView />
    </>
  );
}
