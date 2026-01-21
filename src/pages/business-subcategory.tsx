import { Helmet } from 'react-helmet-async';

import { BusinessSubcategoryView } from 'src/sections/business-subcategory/business-subcategory-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Business Subcategory</title>
      </Helmet>

      <BusinessSubcategoryView />
    </>
  );
}
