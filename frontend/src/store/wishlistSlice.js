import { createSlice } from '@reduxjs/toolkit'

export const storageKey = 'modimal.wishlist'

function readIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey))
    if (!Array.isArray(ids)) return []
    return [...new Set(ids.filter(id => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id))
      .map(id => id.toLowerCase()))]
  } catch {
    return []
  }
}

const wishlist = createSlice({
  name: 'wishlist',
  initialState: readIds,
  reducers: {
    toggleProduct(ids, { payload: id }) {
      const index = ids.indexOf(id)
      if (index === -1) ids.push(id)
      else ids.splice(index, 1)
    },
    removeMissing(ids, { payload }) {
      return ids.filter(id => !payload.includes(id))
    },
  },
})

export const { toggleProduct, removeMissing } = wishlist.actions
export default wishlist.reducer
