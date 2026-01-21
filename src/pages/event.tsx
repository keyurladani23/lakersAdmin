import { Helmet } from 'react-helmet-async';

import { EventView } from 'src/sections/event/event-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Event</title>
      </Helmet>

      <EventView />
    </>
  );
}
