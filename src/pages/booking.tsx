import React from 'react';
import { Helmet } from 'react-helmet-async';

import { Bookings } from 'src/sections/booking/booking-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Booking</title>
      </Helmet>

      <Bookings />
    </>
  );
}
