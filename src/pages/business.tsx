import React from 'react';
import { Helmet } from 'react-helmet-async';

import { BusinessView } from 'src/sections/business/business-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Business</title>
      </Helmet>
      <BusinessView />
    </>
  );
}
