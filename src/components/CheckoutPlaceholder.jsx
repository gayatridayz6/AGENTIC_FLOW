import { navigateTo, ROUTES } from '../services/navigation';

/** Placeholder for the /checkout route (checkout itself is out of scope for CCP-2). */
export default function CheckoutPlaceholder() {
  return (
    <section className="checkout-placeholder" aria-labelledby="checkout-title">
      <h1 id="checkout-title" className="page-title">
        Checkout 🎉
      </h1>
      <p>Checkout is coming soon! Ask a grown-up to help when it&apos;s ready.</p>
      <button type="button" className="btn btn--primary" onClick={() => navigateTo(ROUTES.HOME)}>
        Back to Shopping
      </button>
    </section>
  );
}
