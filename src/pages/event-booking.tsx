import React from 'react';
import { Helmet } from 'react-helmet-async';

import { EventBookingView } from 'src/sections/event-booking/eventBookong-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Event Booking</title>
      </Helmet>

      <EventBookingView />
    </>
  );
}
