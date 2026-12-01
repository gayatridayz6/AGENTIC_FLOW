import React from 'react';
import { useSelector } from 'react-redux';
import { selectCartCount } from '../store/cartSlice';

export default function CartCounter() {
  const count = useSelector(selectCartCount);
  return (
    <span className="cart-counter" data-testid="cart-counter" aria-label="Items in cart">
      Cart: {count}
    </span>
  );
}
