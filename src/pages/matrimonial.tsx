import React from 'react';
import { Helmet } from 'react-helmet-async';

import { MatrimonialView } from 'src/sections/matrimonial/matrimonial-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Matrimonial</title>
      </Helmet>

      <MatrimonialView />
    </>
  );
}
