import { useState } from 'react';
import { Box, Image as ImageIcon, MessageCircle, Rotate3D } from 'lucide-react';
import { buildWhatsAppUrl, type ProductItem } from '../data/siteData';
import { ensureModelViewerLoaded } from '../utils/modelViewer';

interface ProductCardProps {
  product: ProductItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const [show3D, setShow3D] = useState(false);
  const [ready3D, setReady3D] = useState(false);

  const toggle3D = async () => {
    if (!product.has3D) return;
    if (!show3D) {
      setShow3D(true);
      await ensureModelViewerLoaded();
      setReady3D(true);
    } else {
      setShow3D(false);
    }
  };

  const whatsappLink = buildWhatsAppUrl(
    `Hello Mark Make Computers, please share the wholesale quote and current availability for: ${product.name}.`,
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE3DF] bg-white shadow-xs transition duration-200 hover:border-[#0F3D2E] hover:shadow-md">
      {/* Studio Media / Interactive 3D Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#DCE3DF] bg-[#F1F5F3]">
        {show3D && product.modelUrl ? (
          ready3D ? (
            <model-viewer
              src={product.modelUrl}
              poster={product.posterUrl ?? product.image}
              alt={product.modelAlt ?? product.imageAlt}
              camera-controls=""
              auto-rotate=""
              auto-rotate-delay="1200"
              rotation-per-second="22deg"
              shadow-intensity="1"
              shadow-softness="0.85"
              loading="lazy"
              exposure="1.05"
              touch-action="pan-y"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#F1F5F3]">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#DCE3DF] border-t-[#0F3D2E]" />
            </div>
          )
        ) : (
          <img
            src={product.image}
            alt={product.imageAlt}
            width={640}
            height={480}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        )}

        {/* Executive Forest Badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/92 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs backdrop-blur">
            {product.has3D && <Box className="h-3 w-3 text-[#A7F3D0]" aria-hidden="true" />}
            {product.badge}
          </span>
        </div>

        {/* 360° 3D View Toggle */}
        {product.has3D && (
          <button
            type="button"
            onClick={toggle3D}
            aria-pressed={show3D}
            aria-label={
              show3D ? `Show photo of ${product.name}` : `Open 360 degree 3D view of ${product.name}`
            }
            className={`absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-xs transition ${
              show3D
                ? 'border-[#0F3D2E] bg-[#0F3D2E] text-white hover:bg-[#14533E]'
                : 'border-[#0F3D2E]/70 bg-white/95 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white'
            }`}
          >
            {show3D ? (
              <>
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Photo View
              </>
            ) : (
              <>
                <Rotate3D className="h-3.5 w-3.5" aria-hidden="true" />
                3D View (360°)
              </>
            )}
          </button>
        )}
      </div>

      {/* Details & Specs Table */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F3D2E]">
          {product.brandLine}
        </p>
        <h3 className="mt-1.5 text-lg font-bold text-[#141A18]">{product.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5652]">{product.summary}</p>

        <dl className="mt-4 divide-y divide-[#DCE3DF] rounded-xl border border-[#DCE3DF] bg-[#F7F8FA] px-3.5 py-1 text-xs">
          {product.specs.map((spec) => (
            <div key={spec.label} className="flex items-start justify-between gap-3 py-2">
              <dt className="font-semibold text-[#4B5652]">{spec.label}</dt>
              <dd className="text-right font-medium text-[#141A18]">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F3D2E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0F3D2E]" aria-hidden="true" />
            {product.availability}
          </span>
        </div>

        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#14533E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D2E]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Get Wholesale Quote on WhatsApp
        </a>
      </div>
    </article>
  );
}
