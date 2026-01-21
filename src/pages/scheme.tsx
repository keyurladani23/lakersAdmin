import { Helmet } from 'react-helmet-async';

import { SchemeView } from 'src/sections/scheme/scheme-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Scheme</title>
      </Helmet>

      <SchemeView />
    </>
  );
}
