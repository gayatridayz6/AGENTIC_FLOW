import CartIcon from './CartIcon';
import { navigateTo, ROUTES } from '../services/navigation';

/** Navigation bar with the brand and the cart icon + live badge (AC1). */
export default function Header() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main">
        <a
          className="site-brand"
          href={ROUTES.HOME}
          onClick={(event) => {
            event.preventDefault();
            navigateTo(ROUTES.HOME);
          }}
        >
          <span aria-hidden="true">🎈</span> Happy Toy Box
        </a>
        <CartIcon />
      </nav>
    </header>
  );
}
