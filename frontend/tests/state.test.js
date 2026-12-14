import test from 'node:test'
import assert from 'node:assert/strict'
import wishlist, { toggleProduct, removeMissing } from '../src/store/wishlistSlice.js'
import { changeFilter, productQuery, selectedFilters } from '../src/shop/filters.js'

test('wishlist toggles and removes missing items without changing other selections', () => {
  const before = ['first']
  const saved = wishlist(before, toggleProduct('second'))
  assert.deepEqual(saved, ['first', 'second'])
  assert.deepEqual(wishlist(saved, toggleProduct('first')), ['second'])
  assert.deepEqual(wishlist(saved, removeMissing(['second'])), before)
})

test('filter history remains immutable and newest resets explicit sort', () => {
  const before = new URLSearchParams('minPrice=0&maxPrice=120&color=black&inStock=false')
  const sorted = changeFilter(before, 'sort', 'price_desc', true)
  assert.equal(before.has('sort'), false)
  assert.equal(new URLSearchParams(productQuery(sorted, 'plus-size')).get('inStock'), 'false')
  assert.equal(changeFilter(sorted, 'sort', 'newest', true).toString(), before.toString())
  assert.deepEqual(selectedFilters(before, []).map(item => item.value), ['0', '120'])
})
