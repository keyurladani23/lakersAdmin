import { Helmet } from 'react-helmet-async';

import { ProductCategoryView } from 'src/sections/product-category/product-category-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Product Category</title>
      </Helmet>

      <ProductCategoryView />
    </>
  );
}
