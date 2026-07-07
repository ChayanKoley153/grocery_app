import CatalogControls from "../components/catalogControl/CatalogControls.jsx";
import ProductList from "../components/productList/ProductList.jsx";
import { useCatalogFilters } from "../hooks/useCatalogFilters.js";

export default function HomePage() {
  const {
    search,
    setSearch,
    category,
    setCategory,
    sort,
    setSort,
    visibleProducts,
  } = useCatalogFilters();

  return (
    <section className="catalog-page">
      <div className="catalog-intro">
        <h2>Fresh Picks for You ✨</h2>
        <p>Handpicked items delivered to your doorstep</p>
      </div>

      <CatalogControls
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        sort={sort}
        onSortChange={setSort}
      />

      <ProductList products={visibleProducts} />
    </section>
  );
}