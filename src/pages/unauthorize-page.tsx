import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { NotFoundView } from 'src/sections/error';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`401 unauthorize to access! | Error - ${CONFIG.appName}`}</title>
      </Helmet>

      <NotFoundView
        title="Sorry, Unauthorized Access!"
        subtitle="You don’t have permission to view this page. Please check your credentials or contact the administrator if you believe this is a mistake."
        image="/assets/illustrations/illustration-401.svg"
        buttonText="Go to home"
        buttonLink="/dashboard"
      />
    </>
  );
}
