import { Helmet } from 'react-helmet-async';

import { AmenitySlotsView } from 'src/sections/amenity-slots/amenity-slots-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Amenity Slots</title>
      </Helmet>

      <AmenitySlotsView />
    </>
  );
}
