import React from 'react';
import { useStore } from '../context/StoreContext';

export default function WhatsAppButton() {
  const { storeSettings } = useStore();
  if (!storeSettings?.whatsapp_number) return null;

  const message = encodeURIComponent("مرحباً TOR-STORE، أود الاستفسار عن كوليكشن الملابس المتاح.");
  const whatsappUrl = `https://wa.me/${storeSettings.whatsapp_number}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-white border-2 border-black p-4 rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 group flex items-center justify-center"
      style={{ boxShadow: '4px 4px 0px #111' }}
    >
      <svg 
        className="w-6 h-6 transition-colors duration-300"
        fill="currentColor" 
        viewBox="0 0 24 24"
        style={{ color: 'var(--active-neon)' }}
      >
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.244 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.713-1.457L0 24zm6.59-4.846c1.66.986 3.288 1.488 4.657 1.491 5.423.002 9.834-4.394 9.836-9.807.001-2.624-1.013-5.091-2.859-6.94s-4.308-2.868-6.93-2.868c-5.43 0-9.843 4.4-9.845 9.814-.001 1.738.481 3.43 1.392 4.931l-.98 3.574 3.689-.965zm10.741-6.19c-.292-.145-1.728-.853-1.996-.952-.267-.099-.462-.148-.657.145-.194.293-.752.951-.922 1.146-.17.195-.341.219-.633.074-.292-.145-1.233-.454-2.35-1.453-.87-.775-1.457-1.732-1.628-2.024-.17-.292-.018-.45.129-.594.132-.13.292-.341.438-.512.146-.17.194-.292.292-.487.097-.195.048-.365-.024-.511-.073-.146-.657-1.583-.9-2.17-.236-.575-.478-.497-.657-.506-.17-.008-.365-.01-.56-.01s-.511.073-.779.365c-.268.292-1.022 1-.1022 2.438s2.093 2.826 2.385 3.215c.292.39 4.116 6.284 9.972 8.815 1.393.602 2.481.962 3.327 1.23.1.396 1.373 1.258 2.27 1.124.996-.149 1.728-.707 1.996-1.388.268-.683.268-1.268.195-1.388-.073-.12-.268-.194-.56-.34z"/>
      </svg>
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out text-xs font-black uppercase tracking-wider text-black mr-0 group-hover:mr-2">
        تحدث معنا
      </span>
    </a>
  );
}