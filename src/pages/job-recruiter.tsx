import { Helmet } from 'react-helmet-async';

import { JobRecruiter } from 'src/sections/job-recruiter/job-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Job Recruiter `}</title>
      </Helmet>

      <JobRecruiter />
    </>
  );
}
