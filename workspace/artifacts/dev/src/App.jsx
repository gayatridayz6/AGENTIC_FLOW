import { Component } from 'react';
import Header from './components/Header';
import ProductList from './components/ProductList';
import CartSummary from './components/CartSummary';
import './styles.css';

// Top-level error boundary: generic message only, no stack traces or internals in the DOM.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <p role="alert">Something went wrong. Please reload the page.</p>;
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Header />
      <main className="app-main">
        <ProductList />
        <CartSummary />
      </main>
    </ErrorBoundary>
  );
}
