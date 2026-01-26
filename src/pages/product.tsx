import { Helmet } from 'react-helmet-async';
import { ProductView } from 'src/sections/lakers-product/product-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Product</title>
      </Helmet>

      <ProductView />
    </>
  );
}
