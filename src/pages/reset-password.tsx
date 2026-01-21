import { Helmet } from 'react-helmet-async';

import { ResetPassword } from 'src/sections/auth/reset-password';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Reset Password</title>
      </Helmet>
      <ResetPassword />
    </>
  );
}
