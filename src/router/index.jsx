import { createBrowserRouter } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import CheckoutLayout from "../components/layout/CheckoutLayout";

import Home from "../pages/Home";
import Shop from "../pages/Shop";
import PlusSize from "../pages/PlusSize";
import ProductDetail from "../pages/ProductDetail";
import Modiweek from "../pages/Modiweek";
import Search from "../pages/Search";
import Wishlist from "../pages/Wishlist";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Cart from "../pages/Cart";
import Sustainability from "../pages/Sustainability";
import SustainableMaterials from "../pages/SustainableMaterials";
import Faqs from "../pages/Faqs";
import ContactUs from "../pages/ContactUs";
import NotFound from "../pages/NotFound";

import Information from "../pages/checkout/Information";
import Shipping from "../pages/checkout/Shipping";
import Payment from "../pages/checkout/Payment";
import PaymentSuccess from "../pages/checkout/PaymentSuccess";
import PaymentError from "../pages/checkout/PaymentError";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "shop", element: <Shop /> },
      { path: "shop/:id", element: <ProductDetail /> },
      { path: "plus-size", element: <PlusSize /> },
      { path: "plus-size/:id", element: <ProductDetail /> },
      { path: "modiweek/:id", element: <Modiweek /> },
      { path: "search", element: <Search /> },
      { path: "wishlist", element: <Wishlist /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "sustainability", element: <Sustainability /> },
      { path: "sustainability/materials", element: <SustainableMaterials /> },
      { path: "faqs", element: <Faqs /> },
      { path: "contact-us", element: <ContactUs /> },
      { path: "payment/success", element: <PaymentSuccess /> },
      { path: "payment/error", element: <PaymentError /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    element: <CheckoutLayout />,
    children: [
      { path: "cart", element: <Cart /> },
      { path: "checkout/information", element: <Information /> },
      { path: "checkout/shipping", element: <Shipping /> },
      { path: "checkout/payment", element: <Payment /> },
    ],
  },
]);