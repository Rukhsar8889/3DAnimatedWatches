import { useEffect } from 'react'
import { usePage, pageHref } from '../context/PageContext'
import ProductDetail from '../components/ProductDetail'

/**
 * Thin page wrapper around the existing <ProductDetail /> component.
 *
 * In a future state this will look up the product by `params.id` and pass
 * product-specific data into <ProductDetail />.  For now the component
 * renders its built-in demo product, which keeps the route valid.
 */
export default function SingleProductPage() {
  const { params, navigate } = usePage()

  // If someone lands on /product/ with no id, kick them to the shop.
  useEffect(() => {
    if (!params.id) navigate('/shop', { replace: true })
  }, [params.id, navigate])

  return (
    <>
      <ProductDetail productId={params.id} />

      {/* Below-the-fold cross-sell teaser so the page feels finished */}
      <section className="bg-noir-900 pb-24">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="flex items-end justify-between border-t border-diamond-100/[0.06] pt-10">
            <h2 className="font-playfair text-2xl text-diamond-100">You may also like</h2>
            <a href={pageHref('/shop')} onClick={(e) => { e.preventDefault(); navigate('/shop') }} className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/70 hover:text-gold-200">
              View the collection →
            </a>
          </div>
        </div>
      </section>
    </>
  )
}