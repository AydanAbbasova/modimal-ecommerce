import { createSlice } from '@reduxjs/toolkit'
import { currentUser } from '../api/auth'
import { submitCheckout } from '../api/checkout'

// Keep the bearer token out of Redux actions, DevTools and browser storage.
let token
let timer

const auth = createSlice({
  name: 'auth',
  initialState: { user: null, expired: false },
  reducers: {
    signedIn: (_, { payload }) => ({ user: payload, expired: false }),
    signedOut: (_, { payload }) => ({ user: null, expired: payload }),
  },
})

export const logout = (expired = false) => dispatch => {
  clearTimeout(timer)
  token = undefined
  dispatch(auth.actions.signedOut(expired))
}

export const startSession = session => dispatch => {
  // Only use exp for the UI timer. The API validates the signature on /auth/me.
  const payload = session.token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
  const expires = JSON.parse(atob(payload)).exp * 1000
  if (!Number.isFinite(expires) || expires <= Date.now()) throw new Error('Invalid session')
  clearTimeout(timer)
  token = session.token
  function expire() {
    const remaining = expires - Date.now()
    if (remaining <= 0) dispatch(logout(true))
    else timer = setTimeout(expire, Math.min(remaining, 2147483647))
  }
  dispatch(auth.actions.signedIn(session.user))
  expire()
}

export const verifySession = signal => async dispatch => {
  const active = token
  try {
    const user = await currentUser(active, signal)
    if (!signal.aborted && active === token) dispatch(auth.actions.signedIn(user))
  } catch (error) {
    if (signal.aborted || active !== token) return
    if (error.response?.status === 401) dispatch(logout(true))
    else throw error
  }
}

export default auth.reducer

export const checkout = (lines, key, signal) => async (dispatch, getState) => {
  if (!token || signal.aborted || getState().cart !== lines) throw new Error('Session or cart changed')
  const active = token
  try {
    const receipt = await submitCheckout(lines, key, active, signal)
    if (active !== token || getState().cart !== lines || signal.aborted) throw new Error('Session or cart changed')
    return receipt
  } catch (error) {
    if (error.response?.status === 401 && token === active) dispatch(logout(true))
    throw error
  }
}
