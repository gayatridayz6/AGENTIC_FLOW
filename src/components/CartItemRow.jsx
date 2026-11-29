import { computeSubtotal, formatPrice } from '../services/cartService';
import { isSafeImageUrl, PLACEHOLDER_IMAGE } from '../utils/validators';
import QuantityControl from './QuantityControl';
import RemoveItemButton from './RemoveItemButton';

function describeVariant(variant) {
  const parts = [];
  if (variant && variant.size) parts.push(`Size: ${variant.size}`);
  if (variant && variant.color) parts.push(`Color: ${variant.color}`);
  return parts.join(' · ');
}

/** One cart line: image, title, variant, unit price and subtotal (AC3). */
export default function CartItemRow({ item }) {
  const imageSrc = isSafeImageUrl(item.image) ? item.image : PLACEHOLDER_IMAGE;
  const variantText = describeVariant(item.variant);

  return (
    <li className="cart-item" data-testid={`cart-item-${item.id}`}>
      <img className="cart-item__image" src={imageSrc} alt={item.title} width="72" height="72" />
      <div className="cart-item__details">
        <h3 className="cart-item__title">{item.title}</h3>
        {variantText && <p className="cart-item__variant">{variantText}</p>}
        <p className="cart-item__unit">{formatPrice(item.unitPriceCents)} each</p>
        <div className="cart-item__controls">
          <QuantityControl item={item} />
          <RemoveItemButton item={item} />
        </div>
      </div>
      <p className="cart-item__subtotal" aria-label={`Subtotal for ${item.title}`}>
        {formatPrice(computeSubtotal(item))}
      </p>
    </li>
  );
}
