import { useDispatch, useSelector } from 'react-redux'
import { toggleProduct } from '../store/wishlistSlice'
import './wishlist-button.css'

export default function WishlistButton({ product, withText = false }) {
  const saved = useSelector(state => state.wishlist.includes(product._id))
  const dispatch = useDispatch()
  const label = saved ? 'Remove From Wish List' : 'Add To Wish List'
  return (
    <button type="button" className={withText ? 'wish-action' : 'save-link wish-action'}
      aria-pressed={saved} aria-label={label + ': ' + product.name}
      onClick={() => dispatch(toggleProduct(product._id))}>
      {withText && label}
    </button>
  )
}
