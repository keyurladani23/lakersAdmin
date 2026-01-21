import React from 'react';
import { Helmet } from 'react-helmet-async';

import { StoryView } from 'src/sections/story/story-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Story</title>
      </Helmet>

      <StoryView />
    </>
  );
}
