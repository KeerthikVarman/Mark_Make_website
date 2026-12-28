import { useEffect, useState } from 'react';
import {
  Box,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Rotate3D,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, type ProductItem } from '../data/siteData';
import { Viewer360 } from './Viewer360';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onEnquire: (product: ProductItem) => void;
}

export function ProductDetailModal({ product, onClose, onEnquire }: ProductDetailModalProps) {
  const [mode, setMode] = useState<'3d' | 'photo'>('3d');

  useEffect(() => {
    if (!product) return;
    setMode(product.has3D ? '3d' : 'photo');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const whatsappLink = buildWhatsAppUrl(
    `Hello Mark Make Computers, please share price and availability for: ${product.name} (${product.brand} — ${product.model}).`,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[#CBD5E1] bg-white shadow-2xl lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0B1F3A] shadow-xs transition hover:border-[#0B1F3A] hover:bg-[#F8FAFC]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Uniform #F1F5F3 Studio & Interactive 360° Viewer */}
        <div className="flex flex-col border-b border-[#E2E8F0] bg-[#F1F5F3] lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="relative aspect-[4/3] w-full lg:aspect-auto lg:min-h-[460px] lg:flex-1">
            {mode === '3d' && product.has3D ? (
              <Viewer360
                name={product.name}
                poster={product.posterUrl ?? product.image}
                alt={product.modelAlt ?? product.imageAlt}
                modelUrl={product.modelUrl}
                frameSequence={product.frameSequence}
              />
            ) : (
              <img
                src={product.image}
                alt={product.imageAlt}
                className="h-full w-full object-contain p-4"
              />
            )}
          </div>

          {product.has3D && (
            <div className="flex items-center justify-center gap-2 border-t border-[#DCE3DF] bg-white px-4 py-3">
              <button
                type="button"
                onClick={() => setMode('photo')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  mode === 'photo'
                    ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#0B1F3A] hover:border-[#1D4ED8]'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Studio Photo
              </button>
              <button
                type="button"
                onClick={() => setMode('3d')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  mode === '3d'
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#0B1F3A] hover:border-[#1D4ED8]'
                }`}
              >
                <Rotate3D className="h-3.5 w-3.5" aria-hidden="true" />
                Interactive 360° View
              </button>
            </div>
          )}
        </div>

        {/* Right: Structured Hardware Information */}
        <div className="flex flex-col p-6 sm:p-7 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
              {product.category}
            </span>
            {product.has3D && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF7F1] px-2.5 py-1 text-[11px] font-bold text-[#15803D]">
                <Box className="h-3 w-3" aria-hidden="true" />
                360° Ready
              </span>
            )}
          </div>

          <h2 id="product-modal-title" className="mt-3 text-2xl font-bold text-[#0B1F3A]">
            {product.name}
          </h2>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#475569]">
            {product.brand} · {product.model}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#475569]">{product.summary}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Pricing
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0B1F3A]">{product.priceLabel}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Availability
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                {product.availability}
              </p>
            </div>
          </div>

          <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
            Technical Specifications
          </h3>
          <dl className="mt-2 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white px-4 py-1 text-xs">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex items-start justify-between gap-3 py-2.5">
                <dt className="font-semibold text-[#475569]">{spec.label}</dt>
                <dd className="text-right font-medium text-[#0F172A]">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row lg:mt-auto lg:flex-col lg:pt-6">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Enquiry
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnquire(product);
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Enquire Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
