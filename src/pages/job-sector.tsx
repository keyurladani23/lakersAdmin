import { Helmet } from 'react-helmet-async';

import { JobSector } from 'src/sections/job-sector/job-sector-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Job Sector `}</title>
      </Helmet>

      <JobSector />
    </>
  );
}
