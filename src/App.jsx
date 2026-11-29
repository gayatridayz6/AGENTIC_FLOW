import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import Header from './components/Header';
import ProductList from './components/ProductList';
import { hydrateGuestCart, mergeGuestCart } from './store/cartSlice';
import { selectIsAuthenticated } from './store/authSlice';
import { loadGuestCart } from './services/cartStorage';
import { GENERIC_ERROR_MESSAGE } from './services/cartService';

export function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(hydrateGuestCart(loadGuestCart()));
  }, [dispatch]);

  // Merge the guest cart into the backend cart once, on the false -> true auth transition.
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const wasAuthenticated = useRef(isAuthenticated);
  useEffect(() => {
    const justLoggedIn = !wasAuthenticated.current && isAuthenticated;
    wasAuthenticated.current = isAuthenticated;
    if (!justLoggedIn) return;
    dispatch(mergeGuestCart()).then((result) => {
      if (mergeGuestCart.rejected.match(result)) {
        toast.error((result.payload && result.payload.message) || GENERIC_ERROR_MESSAGE);
      }
    });
  }, [isAuthenticated, dispatch]);

  return (
    <>
      <Header />
      <main className="page">
        <h1 className="page__title">Products</h1>
        <ProductList />
      </main>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
