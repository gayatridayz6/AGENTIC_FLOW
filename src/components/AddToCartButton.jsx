import React from 'react';
import { useDispatch } from 'react-redux';
import { addItem } from '../store/cartSlice';

export default function AddToCartButton({ product }) {
  const dispatch = useDispatch();
  return (
    <button
      type="button"
      className="add-to-cart-btn"
      onClick={() => dispatch(addItem({ id: product.id }))}
    >
      Add to Cart
    </button>
  );
}
