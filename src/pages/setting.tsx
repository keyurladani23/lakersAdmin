import React from 'react';
import { Helmet } from 'react-helmet-async';

import { Settings } from 'src/sections/setting/setting-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Setting</title>
      </Helmet>

      <Settings />
    </>
  );
}
