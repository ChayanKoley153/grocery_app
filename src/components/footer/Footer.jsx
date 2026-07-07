import { Link } from "react-router-dom";
import { CATEGORIES } from "../../data/products.js";

export default function Footer() {
  const year = new Date().getFullYear();
  const shopCategories = CATEGORIES.filter((c) => c !== "All");

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Brand */}
        <div className="footer-brand">
          <h2 className="footer-logo">🛒 Grocery Store</h2>
          <p>
            Fresh groceries delivered with quality, affordability, and care.
            Shop daily essentials at the best prices.
          </p>
        </div>

        {/* Shop */}
        <div className="footer-column">
          <h3>Shop</h3>
          <Link to="/">Home</Link>
          <Link to="/cart">Cart</Link>
        </div>

        {/* Categories */}
        <div className="footer-column">
          <h3>Categories</h3>
          {shopCategories.map((category) => (
            <span key={category}>{category}</span>
          ))}
        </div>

        {/* Information */}
        <div className="footer-column">
          <h3>Offers</h3>
          <p>🎉 ₹500+ → 5% OFF</p>
          <p>🎉 ₹1000+ → 10% OFF</p>
          <p>🎉 ₹2000+ → 15% OFF</p>
          <p>💳 Apply coupons in your cart.</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {year} Grocery Store • Built with ❤️ using React
      </div>
    </footer>
  );
}