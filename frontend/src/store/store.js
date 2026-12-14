import { configureStore } from '@reduxjs/toolkit'
import wishlist, { storageKey } from './wishlistSlice'
import auth from './authSlice'
import cart, { cartKey } from './cartSlice'

export const store = configureStore({ reducer: { wishlist, auth, cart } })

function persistShoppingState() {
  try {
    const { wishlist, cart } = store.getState()
    localStorage.setItem(storageKey, JSON.stringify(wishlist))
    localStorage.setItem(cartKey, JSON.stringify(cart))
  } catch {
    // Storage can be unavailable in private browsing. Redux still works in memory.
  }
}

persistShoppingState()
store.subscribe(persistShoppingState)
