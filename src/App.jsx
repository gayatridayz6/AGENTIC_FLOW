import { ToastContainer } from 'react-toastify';
import './catalog.css';
import Header from './components/Header';
import ProductList from './components/ProductList';
import CartSummary from './components/CartSummary';
import { kidsProducts } from './data/kidsProducts';

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="catalog-page">
        <h2>Kids Products</h2>
        <ProductList products={kidsProducts} />
        <CartSummary products={kidsProducts} />
      </main>
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
}
