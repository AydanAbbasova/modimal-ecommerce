import RouteNotice, { Bundles } from './layout/RouteNotice'
import { destination, newInAliases } from './layout/menus'
import { createBrowserRouter, Navigate, useSearchParams } from 'react-router-dom'
import Layout from './layout/Layout'
import Home from './home/Home'
import ShopAll from './shop/ShopAll'
import ProductDetails from './product/ProductDetails'
import ModiweekPage from './modiweek/ModiweekPage'
import Wishlist from './wishlist/Wishlist'
import ShoppingBag from './cart/ShoppingBag'
import { lazy, Suspense } from 'react'
import Support from './support/Support'
import AuthForm from './auth/AuthForm'
import Account, { ProtectedRoute } from './auth/Account'

const Checkout = lazy(() => import('./checkout/Checkout'))
const Sustainability = lazy(() => import('./sustainability/Sustainability'))

function deferred(element) {
  return <Suspense fallback={<p role="status">Loading…</p>}>{element}</Suspense>
}

const unavailable = {
  'new-in/tees': 'Tees',
  'new-in/fall-collection': 'Fall Collection',
  'collection/tees': 'Tees',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  copyright: 'Copyright Notice',
  returns: 'Returns & Refunds',
  club: 'Modimal Club',
  careers: 'Careers',
  visit: 'Visit Us',
}

function NewInCategory({ label }) {
  const [params] = useSearchParams()
  const target = new URL(destination({ path: '/new-in' }, label), window.location.origin)
  for (const [key, value] of params) {
    if (key !== 'category') target.searchParams.set(key, value)
  }
  return <Navigate replace to={target.pathname + target.search} />
}

export const router = createBrowserRouter([
  { path: '/checkout', element: deferred(<Checkout />) },
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'faqs', element: <Support /> },
      { path: 'contact', element: <Support contact /> },
      { path: 'sustainability', element: deferred(<Sustainability />) },
      { path: 'sustainability/mission', element: deferred(<Sustainability />) },
      { path: 'sustainability/materials', element: deferred(<Sustainability materials />) },
      { path: 'collection', element: <ShopAll /> },
      { path: 'shop-all', element: <ShopAll /> },
      { path: 'plus-size', element: <ShopAll key="plus-size" plusSize /> },
      { path: 'products/:id', element: <ProductDetails /> },
      { path: 'modiweek/:day?', element: <ModiweekPage /> },
      { path: 'wishlist', element: <Wishlist /> },
      { path: 'shopping-bag', element: <ShoppingBag /> },
      { path: 'login', element: <AuthForm key="login" /> },
      { path: 'register', element: <AuthForm key="register" register /> },
      { path: 'account', element: <ProtectedRoute><Account /></ProtectedRoute> },
      { path: 'search', element: <ShopAll searchPage /> },
      { path: 'new-in', element: <ShopAll collection="new-in" title="New In" /> },
      ...Object.entries(newInAliases).map(([slug, label]) => ({
        path: 'new-in/' + slug, element: <NewInCategory label={label} />,
      })),
      { path: 'collection/best-seller', element: <ShopAll collection="best-seller" title="Best Sellers" /> },
      { path: 'collection/occasion-wear', element: <ShopAll collection="occasion-wear" title="Occasion Wear" /> },
      { path: 'collection/matching-set', element: <ShopAll collection="matching-set" title="Matching Set" /> },
      { path: 'collection/suiting', element: <ShopAll collection="suiting" title="Suiting" /> },
      { path: 'collection/bundles', element: <Bundles /> },
      { path: 'support', element: <Navigate replace to="/contact" /> },
      { path: 'shipping', element: <Navigate replace to="/faqs#shipping" /> },
      ...Object.entries(unavailable).map(([path, title]) => ({
        path, element: <RouteNotice title={title} />,
      })),
      { path: '*', element: <RouteNotice /> },
    ],
  },
])
