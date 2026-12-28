import { useState } from 'react';
import { Box, Eye, Image as ImageIcon, MessageCircle, Rotate3D } from 'lucide-react';
import { buildWhatsAppUrl, type ProductItem } from '../data/siteData';
import { Viewer360 } from './Viewer360';

interface ProductCardProps {
  product: ProductItem;
  onSelect: (product: ProductItem) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const [show3D, setShow3D] = useState(false);

  const whatsappLink = buildWhatsAppUrl(
    `Hello Mark Make Computers, please share price and availability for: ${product.name} (${product.brand} — ${product.model}).`,
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8]/60 hover:shadow-lg hover:shadow-[#0B1F3A]/8">
      {/* Uniform #F1F5F3 Studio Photography / Interactive 360° Stage */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E2E8F0] bg-[#F1F5F3]">
        {show3D && product.has3D ? (
          <Viewer360
            name={product.name}
            poster={product.posterUrl ?? product.image}
            alt={product.modelAlt ?? product.imageAlt}
            modelUrl={product.modelUrl}
            frameSequence={product.frameSequence}
            onExpand={() => onSelect(product)}
            compact
          />
        ) : (
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="block h-full w-full focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8]"
            aria-label={`View full details for ${product.name}`}
          >
            <img
              src={product.image}
              alt={product.imageAlt}
              width={640}
              height={480}
              loading="lazy"
              className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
            />
          </button>
        )}

        {/* Top Category Badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1F3A]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {product.has3D && <Box className="h-3 w-3 text-[#93C5FD]" aria-hidden="true" />}
            {product.category}
          </span>
        </div>

        {/* Inline 360° Toggle (loads ONLY this model when clicked) */}
        {product.has3D && (
          <button
            type="button"
            onClick={() => setShow3D((prev) => !prev)}
            aria-pressed={show3D}
            aria-label={
              show3D ? `Show photo of ${product.name}` : `Open 360 degree view of ${product.name}`
            }
            className={`absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-xs transition ${
              show3D
                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white hover:bg-[#1E3A5F]'
                : 'border-[#1D4ED8] bg-white/95 text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white'
            }`}
          >
            {show3D ? (
              <>
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Photo
              </>
            ) : (
              <>
                <Rotate3D className="h-3.5 w-3.5" aria-hidden="true" />
                360° View
              </>
            )}
          </button>
        )}
      </div>

      {/* Consistent Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
          {product.brand} · {product.model}
        </p>
        <h3 className="mt-1.5 text-lg font-bold text-[#0B1F3A]">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-left transition hover:text-[#1D4ED8]"
          >
            {product.name}
          </button>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">{product.summary}</p>

        <dl className="mt-4 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1 text-xs">
          {product.specs.map((spec) => (
            <div key={spec.label} className="flex items-start justify-between gap-3 py-2">
              <dt className="font-semibold text-[#475569]">{spec.label}</dt>
              <dd className="text-right font-medium text-[#0F172A]">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
            {product.availability}
          </span>
          <span className="font-semibold text-[#0B1F3A]">{product.priceLabel}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0B1F3A] bg-white px-3 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#1D4ED8]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Details &amp; 360°
          </button>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#15803D]"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
