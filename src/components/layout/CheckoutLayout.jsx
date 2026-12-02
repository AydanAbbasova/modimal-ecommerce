import { Link, Outlet } from "react-router-dom";

const CheckoutLayout = () => (
  <>
    <header>
      <Link to="/">modimal</Link>
    </header>
    <main>
      <Outlet />
    </main>
  </>
);

export default CheckoutLayout;