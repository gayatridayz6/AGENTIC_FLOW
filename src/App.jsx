import React from 'react';
import ProductList from './components/ProductList';
import CartSummary from './components/CartSummary';
import CartCounter from './components/CartCounter';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Kids Toy Shop</h1>
        <CartCounter />
      </header>
      <main>
        <ProductList />
        <CartSummary />
      </main>
    </div>
  );
}
