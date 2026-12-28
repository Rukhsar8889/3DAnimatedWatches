import { useLenis } from './hooks/useLenis'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Press from './components/Press'
import Problem from './components/Problem'
import Solution from './components/Solution'
import DeferredShowcase from './components/DeferredShowcase'
import Browse from './components/Browse'
import Features from './components/Features'
import Testimonials from './components/Testimonials'
import Tiers from './components/Tiers'
import FAQ from './components/FAQ'
import CTA from './components/CTA'
import Footer from './components/Footer'
import ProductDetail from './components/ProductDetail'
import { PageProvider, usePage } from './context/PageContext'
import { CartProvider } from './context/CartContext'

/* Routed pages */
import ShopPage        from './pages/ShopPage'
import BlogPage        from './pages/BlogPage'
import SingleProductPage from './pages/SingleProductPage'
import ContactPage     from './pages/ContactPage'
import CartPage        from './pages/CartPage'
import CheckoutPage    from './pages/CheckoutPage'
import AccountPage     from './pages/AccountPage'

/**
 * Route table — keeps the page switch flat and easy to extend.  `home` keeps
 * the existing landing-page flow on the root URL so the hero stays the first
 * impression when visitors arrive.
 */
function RoutedShell() {
  const { page } = usePage()

  // Pages that replace the landing entirely get rendered here.
  if (page === 'shop')     return <ShopPage />
  if (page === 'blog')     return <BlogPage />
  if (page === 'product')  return <SingleProductPage />
  if (page === 'contact')  return <ContactPage />
  if (page === 'cart')     return <CartPage />
  if (page === 'checkout') return <CheckoutPage />
  if (page === 'account')  return <AccountPage />

  // Default = landing page (everything the user already saw).
  return (
    <main>
      <Hero />
      <Press />
      <Problem />
      <Solution />
      <DeferredShowcase />
      <ProductDetail />
      <Features />
      <Testimonials />
      <Tiers />
      <FAQ />
      <CTA />
    </main>
  )
}

export default function App() {
  useLenis()

  return (
    <PageProvider>
      <CartProvider>
        <div className="relative bg-noir-900 text-diamond-100 min-h-screen selection:bg-gold-400 selection:text-noir-900">
          <Navbar />
          <RoutedShell />
          <Footer />
        </div>
      </CartProvider>
    </PageProvider>
  )
}