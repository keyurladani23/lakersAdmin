import { Helmet } from 'react-helmet-async';

// eslint-disable-next-line import/no-named-as-default
import ProjectView from 'src/sections/projects/projects';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>About Us</title>
      </Helmet>

      <ProjectView />
    </>
  );
}
