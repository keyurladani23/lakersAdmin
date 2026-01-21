import React from 'react';
import { Helmet } from 'react-helmet-async';

import { AboutUsView } from 'src/sections/about-us/about-us-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>About Us</title>
      </Helmet>

      <AboutUsView />
    </>
  );
}
