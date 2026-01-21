import { Helmet } from 'react-helmet-async';

import { JobSkill } from 'src/sections/job-skill/job-skill-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Job Skill `}</title>
      </Helmet>

      <JobSkill />
    </>
  );
}
