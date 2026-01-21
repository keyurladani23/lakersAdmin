import { Helmet } from 'react-helmet-async';

import { JobSeeker } from 'src/sections/job-seeker/job-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Job Seeker `}</title>
      </Helmet>

      <JobSeeker />
    </>
  );
}
