import { Helmet } from 'react-helmet-async';

import { LocationView } from 'src/sections/location/location-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>District</title>
      </Helmet>

      <LocationView />
    </>
  );
}
