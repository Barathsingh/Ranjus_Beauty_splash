import { StrictMode, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import './index.css';
import { Footer, Navbar, WhatsAppFloat } from './components/Layout';
import { ThemeProvider } from './lib/theme';
import { ToastProvider } from './components/Toast';
import Home from './pages/Home';

const Services = lazy(() => import('./pages/Simple').then((m) => ({ default: m.Services })));
const Portfolio = lazy(() => import('./pages/Simple').then((m) => ({ default: m.Portfolio })));
const Mehendi = lazy(() => import('./pages/Simple').then((m) => ({ default: m.Mehendi })));
const Book = lazy(() => import('./pages/Book'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/admin/Admin'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return <p className="py-32 text-center font-display text-4xl">Page not found</p>;
}

const Loading = () => <p className="py-32 text-center text-muted" role="status">Loading…</p>;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Navbar />
        <main>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/mehendi" element={<Mehendi />} />
              <Route path="/book" element={<Book />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <WhatsAppFloat />
      </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
