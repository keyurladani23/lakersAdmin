import { Helmet } from 'react-helmet-async';

import { JobView } from 'src/sections/job/job-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Job</title>
      </Helmet>

      <JobView />
    </>
  );
}
