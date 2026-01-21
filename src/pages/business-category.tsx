import { Helmet } from 'react-helmet-async';

import { BusinessCategoryView } from 'src/sections/business-category/business-category-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Business Category</title>
      </Helmet>

      <BusinessCategoryView />
    </>
  );
}
