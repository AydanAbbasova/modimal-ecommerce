import { configureStore } from '@reduxjs/toolkit'
import wishlist, { storageKey } from './wishlistSlice'
import auth from './authSlice'
import cart, { cartKey } from './cartSlice'

export const store = configureStore({ reducer: { wishlist, auth, cart } })

let previous = store.getState()

store.subscribe(() => {
  const current = store.getState()
  try {
    if (current.wishlist !== previous.wishlist) {
      localStorage.setItem(storageKey, JSON.stringify(current.wishlist))
    }
    if (current.cart !== previous.cart) {
      localStorage.setItem(cartKey, JSON.stringify(current.cart))
    }
  } catch {
    // Redux remains usable when browser storage is unavailable.
  }
  previous = current
})
