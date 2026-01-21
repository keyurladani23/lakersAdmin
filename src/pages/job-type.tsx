import { Helmet } from 'react-helmet-async';

import { JobType } from 'src/sections/job-type/job-type-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Job Type `}</title>
      </Helmet>

      <JobType />
    </>
  );
}
