import { Helmet } from 'react-helmet-async';

import OtpVerification from 'src/sections/auth/otp-verification';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Otp Verification</title>
      </Helmet>
      <OtpVerification />
    </>
  );
}
