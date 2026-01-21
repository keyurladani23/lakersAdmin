import React from 'react';
import { Helmet } from 'react-helmet-async';

import { QrTemplateView } from 'src/sections/qr-templets/qr-template-list';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Event Attendance</title>
      </Helmet>

      <QrTemplateView />
    </>
  );
}
