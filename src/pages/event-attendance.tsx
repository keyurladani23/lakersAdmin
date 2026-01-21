import React from 'react';
import { Helmet } from 'react-helmet-async';

import { EventAttendanceView } from 'src/sections/event-attendance/eventAttendance-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Event Attendance</title>
      </Helmet>

      <EventAttendanceView />
    </>
  );
}
