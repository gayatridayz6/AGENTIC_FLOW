import React from 'react';
import { useSelector } from 'react-redux';
import { selectCartItems, selectCartTotalCents } from '../store/cartSlice';
import { formatCents, lineTotalCents } from '../utils/priceUtils';

export default function CartSummary() {
  const items = useSelector(selectCartItems);
  const totalCents = useSelector(selectCartTotalCents);

  return (
    <section id="cart" className="cart-summary" aria-label="Cart summary">
      <h2>Cart Summary</h2>
      {items.length === 0 ? (
        <p data-testid="cart-empty">Your cart is empty.</p>
      ) : (
        <ul className="cart-items">
          {items.map((item) => (
            <li key={item.id} data-testid={`cart-item-${item.id}`}>
              {item.title} x {item.quantity} - {formatCents(lineTotalCents(item.price, item.quantity))}
            </li>
          ))}
        </ul>
      )}
      <p className="cart-total" data-testid="cart-total">
        Total: {formatCents(totalCents)}
      </p>
    </section>
  );
}
