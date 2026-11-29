import { useEffect, useState } from 'react';
import Header from './components/Header';
import ProductList from './components/ProductList';
import CartDrawer from './components/CartDrawer';
import CheckoutPlaceholder from './components/CheckoutPlaceholder';
import { currentRoute, ROUTES, subscribeToRoute } from './services/navigation';

export default function App() {
  const [route, setRoute] = useState(currentRoute());

  useEffect(() => subscribeToRoute(() => setRoute(currentRoute())), []);

  return (
    <div className="app">
      <Header />
      <main className="app__main">
        {route === ROUTES.CHECKOUT ? <CheckoutPlaceholder /> : <ProductList />}
      </main>
      <CartDrawer />
    </div>
  );
}
