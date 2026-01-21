import { Helmet } from 'react-helmet-async';

import { AmenitiesView } from 'src/sections/amenities/amenities-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Amenities</title>
      </Helmet>

      <AmenitiesView />
    </>
  );
}
