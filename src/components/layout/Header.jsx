import { NavLink } from "react-router-dom";

const Header = () => (
  <header>
    <nav>
      <NavLink to="/">Home</NavLink>
      <NavLink to="/shop">Shop</NavLink>
      <NavLink to="/plus-size">Plus Size</NavLink>
      <NavLink to="/search">Search</NavLink>
      <NavLink to="/wishlist">Wishlist</NavLink>
      <NavLink to="/cart">Cart</NavLink>
      <NavLink to="/login">Login</NavLink>
    </nav>
  </header>
);

export default Header;