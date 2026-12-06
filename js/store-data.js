/**
 * SYLPHOR — Editorial Garment & Lookbook SVG Studio Art + Default Store Seed
 * Ensures every screen, 3D card, and lookbook renders sharp luxury visuals
 * immediately on first boot and in offline/local preview mode.
 */

export function createGarmentIllustration(type = 'coat', color = '#9E8770', accent = '#141414') {
  const shapes = {
    coat: `
      <path d="M92 52 L116 42 L140 52 L168 74 L156 138 L142 135 L138 96 L138 205 L94 205 L94 96 L90 135 L76 138 L64 74 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M104 45 L116 98 L128 45" fill="none" stroke="${accent}" stroke-width="2.2"/>
      <line x1="116" y1="98" x2="116" y2="205" stroke="${accent}" stroke-width="1.6" opacity="0.65"/>
      <circle cx="107" cy="118" r="2.6" fill="${accent}"/><circle cx="125" cy="118" r="2.6" fill="${accent}"/>
      <circle cx="107" cy="142" r="2.6" fill="${accent}"/><circle cx="125" cy="142" r="2.6" fill="${accent}"/>
    `,
    hoodie: `
      <path d="M95 52 Q116 32 137 52 L166 74 L156 142 L140 138 L138 98 L138 190 L94 190 L94 98 L92 138 L76 142 L66 74 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M98 53 Q116 74 134 53" fill="none" stroke="${accent}" stroke-width="2.2"/>
      <line x1="110" y1="64" x2="110" y2="92" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
      <line x1="122" y1="64" x2="122" y2="92" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
      <path d="M97 140 L135 140 L139 168 L93 168 Z" fill="none" stroke="${accent}" stroke-width="1.8" opacity="0.55"/>
    `,
    sweater: `
      <path d="M95 54 Q116 64 137 54 L167 74 L155 142 L140 138 L138 96 L138 188 L94 188 L94 96 L92 138 L77 142 L65 74 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M96 55 Q116 68 136 55" fill="none" stroke="${accent}" stroke-width="2.5"/>
      <line x1="94" y1="180" x2="138" y2="180" stroke="${accent}" stroke-width="2" opacity="0.5"/>
    `,
    shirt: `
      <path d="M96 50 L116 58 L136 50 L166 72 L156 142 L141 139 L138 94 L138 192 Q116 202 94 192 L94 94 L91 139 L76 142 L66 72 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M96 50 L108 66 L116 58 L124 66 L136 50" fill="none" stroke="${accent}" stroke-width="2"/>
      <line x1="116" y1="58" x2="116" y2="195" stroke="${accent}" stroke-width="1.6" opacity="0.55"/>
    `,
    dress: `
      <line x1="98" y1="42" x2="98" y2="68" stroke="${accent}" stroke-width="2.2"/>
      <line x1="134" y1="42" x2="134" y2="68" stroke="${accent}" stroke-width="2.2"/>
      <path d="M96 68 Q116 82 136 68 L142 115 L154 212 Q116 220 78 212 L90 115 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M100 76 Q116 90 132 76" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.45"/>
    `,
    trousers: `
      <path d="M88 48 L144 48 L152 208 L124 208 L116 105 L108 208 L80 208 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="88" y1="62" x2="144" y2="62" stroke="${accent}" stroke-width="1.8" opacity="0.6"/>
      <line x1="100" y1="70" x2="96" y2="198" stroke="#FFFFFF" stroke-width="1.2" opacity="0.35"/>
      <line x1="132" y1="70" x2="136" y2="198" stroke="#FFFFFF" stroke-width="1.2" opacity="0.35"/>
    `,
    tee: `
      <path d="M96 52 Q116 66 136 52 L166 72 L152 104 L138 98 L138 188 L94 188 L94 98 L80 104 L66 72 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
    `
  };
  const body = shapes[type] || shapes.coat;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 232 248">
      <rect width="232" height="248" fill="#F6F5F2"/>
      <line x1="20" y1="24" x2="212" y2="24" stroke="#C8C4BC" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M116 24 C116 14 123 12 123 18 C123 23 116 25 116 32" fill="none" stroke="#78756E" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M84 48 L116 32 L148 48" fill="none" stroke="#8C6B4F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${body}
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createLookbookIllustration(index = 0) {
  const palettes = [
    { bg: '#E3DFD7', coat: '#9E8770', inner: '#141414', accent: '#B91C1C', title: 'MONOLITH 01' },
    { bg: '#DDD9D0', coat: '#C4633B', inner: '#F6F5F2', accent: '#141414', title: 'ATELIER 02' },
    { bg: '#221B1B', coat: '#B91C1C', inner: '#141414', accent: '#F6F5F2', title: 'NOCTURNE 03' }
  ];
  const p = palettes[index % palettes.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 680">
      <defs>
        <linearGradient id="studioBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.bg}"/>
          <stop offset="100%" stop-color="#CFCAC0"/>
        </linearGradient>
      </defs>
      <rect width="540" height="680" fill="url(#studioBg)"/>
      <circle cx="270" cy="148" r="34" fill="#D4B59E"/>
      <path d="M236 142 Q270 100 304 142 Q298 112 270 110 Q242 112 236 142 Z" fill="#1C1917"/>
      <rect x="256" y="178" width="28" height="28" rx="8" fill="#D4B59E"/>
      <!-- High-fashion silhouette -->
      <path d="M188 218 L244 195 L296 195 L352 218 L392 385 L356 392 L338 290 L338 560 L202 560 L202 290 L184 392 L148 385 Z" fill="${p.coat}"/>
      <path d="M244 195 L270 320 L296 195 Z" fill="${p.inner}"/>
      <path d="M220 560 L254 560 L254 648 L216 648 Z" fill="#141414"/>
      <path d="M286 560 L320 560 L324 648 L286 648 Z" fill="#141414"/>
      <text x="36" y="62" font-family="Georgia, serif" font-size="18" letter-spacing="5" fill="${p.accent}">${p.title}</text>
      <text x="36" y="644" font-family="sans-serif" font-size="12" letter-spacing="3" fill="${p.accent}" opacity="0.7">SYLPHOR STUDIO LOOKBOOK</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_STORE_DATA = {
  settings: {
    id: 1,
    brand_name: 'SYLPHOR',
    brand_tagline: '3D Architectural Tailoring & Digital Wardrobe',
    logo_mode: 'monogram_text',
    logo_light_url: '',
    logo_light_path: '',
    logo_dark_url: '',
    logo_dark_path: '',
    favicon_url: '',
    favicon_path: '',
    bag_label: 'SYLPHOR',
    announcement_enabled: true,
    announcement_text: 'AUTUMN / WINTER ARCHIVE — COMPLIMENTARY EXPRESS SHIPPING OVER $450',
    header_sticky: true,
    header_show_search: true,
    header_bag_label: 'BAG',
    hero_badge: 'LOOKBOOK 01 — WINTER ATELIER',
    hero_title: 'Architectural Silhouettes in Motion.',
    hero_subtitle:
      'Explore garments suspended on our interactive 3D studio rail. Inspect every cut in 360 degrees before placing it in your bag.',
    hero_cta_primary: 'ENTER 3D RAIL',
    hero_cta_secondary: 'VIEW COLLECTION',
    lookbook_next_label: 'NEXT',
    rail_badge_label: 'VIEW',
    rail_title: 'THE RAIL — 3D WARDROBE',
    rail_subtitle:
      'Drag, scroll, or swipe across the brushed steel rail. Click any garment to open the 360° Garment Inspector.',
    inspector_title: '3D GARMENT INSPECTOR',
    collection_title: 'CURATED ARCHIVE',
    collection_subtitle:
      'Precision-cut wardrobe essentials engineered for movement, depth, and longevity.',
    atelier_badge: 'THE MAISON',
    atelier_title: 'Tailored for Three Dimensions.',
    atelier_body:
      'Every SYLPHOR piece is photographed front and back, modeled for real-time 3D drape inspection, and crafted in small numbered runs from Italian wool, brushed organic fleece, and mulberry silk.',
    atelier_image_url: createLookbookIllustration(0),
    atelier_image_path: '',
    footer_bio:
      'SYLPHOR is a contemporary luxury fashion house uniting architectural tailoring with interactive 3D wardrobe curation.',
    footer_email: 'concierge@sylphor.com',
    footer_phone: '+880 1700-000000',
    footer_address: 'Atelier 04, Gulshan Avenue, Dhaka & Milan',
    footer_copyright: '© 2026 SYLPHOR MAISON. ALL RIGHTS RESERVED.',
    newsletter_title: 'PRIVATE ARCHIVE ACCESS',
    newsletter_subtitle:
      'Receive private runway invitations, numbered drop alerts, and atelier notes.',
    social_links: {
      instagram: 'https://instagram.com',
      tiktok: 'https://tiktok.com',
      youtube: 'https://youtube.com',
      pinterest: 'https://pinterest.com'
    },
    footer_columns: [
      {
        title: 'WARDROBE',
        links: [
          { label: 'Lookbook', href: '#lookbook' },
          { label: 'The 3D Rail', href: '#the-rail' },
          { label: 'Curated Archive', href: '#collection' }
        ]
      },
      {
        title: 'MAISON',
        links: [
          { label: 'Atelier Story', href: '#atelier' },
          { label: '3D Care Guide', href: '#atelier' },
          { label: 'Admin Studio', href: './admin/index.html' }
        ]
      },
      {
        title: 'CLIENT SERVICES',
        links: [
          { label: 'Shipping & Returns', href: '#footer' },
          { label: 'Private Concierge', href: '#footer' },
          { label: 'Terms & Privacy', href: '#footer' }
        ]
      }
    ],
    currency_symbol: '$',
    shipping_fee: 25,
    free_shipping_threshold: 450,
    theme_tokens: {
      bgCanvas: '#EAE7E1',
      bgPrimary: '#F6F5F2',
      surfaceWhite: '#FFFFFF',
      textPrimary: '#141414',
      textMuted: '#5B5955',
      accentCrimson: '#B91C1C',
      borderColor: '#E2DED6'
    },
    section_visibility: {
      announcement: true,
      hero_lookbook: true,
      the_rail: true,
      collection_grid: true,
      atelier_story: true,
      newsletter: true,
      footer: true
    }
  },
  navigation: [
    { id: 'nav-1', label: 'Lookbook', href: '#lookbook', display_order: 1, is_visible: true },
    { id: 'nav-2', label: 'The Rail', href: '#the-rail', display_order: 2, is_visible: true },
    { id: 'nav-3', label: 'Collection', href: '#collection', display_order: 3, is_visible: true },
    { id: 'nav-4', label: 'Atelier', href: '#atelier', display_order: 4, is_visible: true },
    { id: 'nav-5', label: 'Contact', href: '#footer', display_order: 5, is_visible: true }
  ],
  products: [
    {
      id: 'prod-coat-1',
      slug: 'sylphor-wool-coat',
      name: 'Sylphor Double-Breasted Wool Coat',
      category: 'Outerwear',
      price: 890,
      compare_at_price: 1050,
      stock: 18,
      status: 'live_3d',
      garment_type: 'coat',
      description:
        'Architectural double-breasted overcoat tailored from brushed Italian virgin wool with structured shoulders and horn buttons.',
      fabric_care: '100% Virgin Wool · Cupro Lining · Specialist Dry Clean',
      front_image_url: createGarmentIllustration('coat', '#9E8770', '#141414'),
      back_image_url: createGarmentIllustration('coat', '#8E7760', '#141414'),
      spin_gif_url: '',
      model_3d_url: '',
      colors: [
        { name: 'Camel Taupe', hex: '#9E8770' },
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Crimson', hex: '#B91C1C' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 1
    },
    {
      id: 'prod-hoodie-2',
      slug: 'atelier-fleece-hoodie',
      name: 'Atelier Heavyweight Hoodie',
      category: 'Knitwear',
      price: 390,
      compare_at_price: null,
      stock: 34,
      status: 'live_3d',
      garment_type: 'hoodie',
      description:
        'Boxy heavyweight organic cotton fleece hoodie with double-lined sculpted hood, concealed kangaroo pocket, and tonal matte drawcords.',
      fabric_care: '480 GSM Organic Cotton Fleece · Cold Gentle Wash',
      front_image_url: createGarmentIllustration('hoodie', '#C4633B', '#141414'),
      back_image_url: createGarmentIllustration('hoodie', '#B55732', '#141414'),
      spin_gif_url: '',
      model_3d_url: '',
      colors: [
        { name: 'Terracotta Rust', hex: '#C4633B' },
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Heather Slate', hex: '#6B6D70' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 2
    },
    {
      id: 'prod-dress-3',
      slug: 'crimson-silk-slip-dress',
      name: 'Crimson Mulberry Silk Slip Dress',
      category: 'Dresses',
      price: 640,
      compare_at_price: 720,
      stock: 7,
      status: 'low_stock',
      garment_type: 'dress',
      description:
        'Bias-cut liquid mulberry silk slip dress with sculpted cowl neckline and delicate hand-rolled spaghetti straps.',
      fabric_care: '100% 22-Momme Mulberry Silk · Dry Clean Only',
      front_image_url: createGarmentIllustration('dress', '#B91C1C', '#141414'),
      back_image_url: createGarmentIllustration('dress', '#991B1B', '#141414'),
      spin_gif_url: '',
      model_3d_url: '',
      colors: [
        { name: 'Sylphor Crimson', hex: '#B91C1C' },
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Ivory Pearl', hex: '#EFECE6' }
      ],
      sizes: ['XS', 'S', 'M', 'L'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 3
    },
    {
      id: 'prod-sweater-4',
      slug: 'heather-cashmere-knit',
      name: 'Heather Cashmere Knit Sweater',
      category: 'Knitwear',
      price: 420,
      compare_at_price: null,
      stock: 22,
      status: 'in_stock',
      garment_type: 'sweater',
      description:
        'Relaxed crew-neck knit spun from fine Mongolian cashmere with ribbed architectural cuffs and dropped shoulder seam.',
      fabric_care: '100% Grade-A Cashmere · Hand Wash Cold',
      front_image_url: createGarmentIllustration('sweater', '#DFDAD0', '#141414'),
      back_image_url: createGarmentIllustration('sweater', '#D2CCC0', '#141414'),
      spin_gif_url: '',
      model_3d_url: '',
      colors: [
        { name: 'Oatmeal Heather', hex: '#DFDAD0' },
        { name: 'Charcoal', hex: '#2A2A2A' },
        { name: 'Camel', hex: '#B09475' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 4
    },
    {
      id: 'prod-shirt-5',
      slug: 'architectural-poplin-shirt',
      name: 'Architectural Poplin Overshirt',
      category: 'Tops',
      price: 310,
      compare_at_price: null,
      stock: 26,
      status: 'live_3d',
      garment_type: 'shirt',
      description:
        'Crisp high-twist Egyptian cotton poplin shirt with concealed placket, elongated cuffs, and curved shirttail hem.',
      fabric_care: '100% Long-Staple Egyptian Cotton · Cold Wash',
      front_image_url: createGarmentIllustration('shirt', '#FFFFFF', '#141414'),
      back_image_url: createGarmentIllustration('shirt', '#F2F0EB', '#141414'),
      spin_gif_url: '',
      model_3d_url: '',
      colors: [
        { name: 'Gallery White', hex: '#F7F6F2' },
        { name: 'Ice Blue', hex: '#CBD5E1' },
        { name: 'Obsidian', hex: '#141414' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: false,
      is_published: true,
      display_order: 5
    },
    {
      id: 'prod-trousers-6',
      slug: 'tailored-pleated-trousers',
      name: 'Tailored Wide-Pleat Trousers',
      category: 'Trousers',
      price: 460,
      compare_at_price: null,
      stock: 15,
      status: 'in_stock',
      garment_type: 'trousers',
      description:
        'High-waisted double-pleated wide-leg trousers cut from fluid Japanese wool-gabardine with crisp front crease.',
      fabric_care: '100% Japanese Wool Gabardine · Dry Clean',
      front_image_url: createGarmentIllustration('trousers', '#1C1C1C', '#444444'),
      back_image_url: createGarmentIllustration('trousers', '#141414', '#444444'),
      spin_gif_url: '',
      model_3d_url: '',
      colors: [
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Espresso', hex: '#3E322B' },
        { name: 'Stone', hex: '#CFC8BC' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 6
    }
  ],
  lookbooks: [
    {
      id: 'lb-1',
      title: 'Look 01 — Monolith Tailoring',
      season: 'WINTER ARCHIVE 26',
      subtitle:
        'Structured camel virgin wool paired with fine oatmeal cashmere and wide-pleat gabardine trousers.',
      model_image_url: createLookbookIllustration(0),
      cta_label: 'NEXT',
      display_order: 1,
      is_published: true,
      product_ids: ['prod-coat-1', 'prod-sweater-4', 'prod-trousers-6']
    },
    {
      id: 'lb-2',
      title: 'Look 02 — Sculpted Street Atelier',
      season: 'WINTER ARCHIVE 26',
      subtitle:
        '480 GSM terracotta organic fleece layered beneath crisp architectural poplin and obsidian tailoring.',
      model_image_url: createLookbookIllustration(1),
      cta_label: 'NEXT',
      display_order: 2,
      is_published: true,
      product_ids: ['prod-hoodie-2', 'prod-shirt-5', 'prod-trousers-6']
    },
    {
      id: 'lb-3',
      title: 'Look 03 — Crimson Nocturne',
      season: 'CAPSULE EDITION',
      subtitle:
        'Liquid mulberry silk in signature Sylphor Crimson balanced with structured outerwear.',
      model_image_url: createLookbookIllustration(2),
      cta_label: 'NEXT',
      display_order: 3,
      is_published: true,
      product_ids: ['prod-dress-3', 'prod-coat-1', 'prod-shirt-5']
    }
  ],
  orders: [
    {
      id: 'ord-demo-1',
      order_code: '#SYL-4091',
      customer_name: 'Elena Vance',
      customer_email: 'elena@sylphor-client.com',
      customer_phone: '+880 1711-004091',
      shipping_address: 'Road 71, House 14, Gulshan 2',
      city: 'Dhaka',
      payment_method: 'Card / Express',
      notes: 'Signature garment bag requested.',
      subtotal: 980,
      shipping_fee: 0,
      total: 980,
      status: 'paid',
      created_at: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      order_items: [
        {
          product_id: 'prod-coat-1',
          product_name: 'Sylphor Double-Breasted Wool Coat',
          unit_price: 890,
          quantity: 1,
          selected_size: 'M',
          selected_color: 'Camel Taupe'
        }
      ]
    },
    {
      id: 'ord-demo-2',
      order_code: '#SYL-4090',
      customer_name: 'Marcus Reid',
      customer_email: 'marcus@atelier-reid.com',
      customer_phone: '+880 1819-004090',
      shipping_address: 'Block E, Banani',
      city: 'Dhaka',
      payment_method: 'Cash on Delivery',
      notes: '',
      subtotal: 390,
      shipping_fee: 25,
      total: 415,
      status: 'processing',
      created_at: new Date(Date.now() - 3600 * 1000 * 22).toISOString(),
      order_items: [
        {
          product_id: 'prod-hoodie-2',
          product_name: 'Atelier Heavyweight Hoodie',
          unit_price: 390,
          quantity: 1,
          selected_size: 'L',
          selected_color: 'Terracotta Rust'
        }
      ]
    }
  ],
  inquiries: [
    {
      id: 'inq-1',
      type: 'newsletter',
      name: 'Sora Takahashi',
      email: 'sora.t@tokyo-atelier.jp',
      subject: 'Private Archive Subscription',
      message: 'Joined from Footer Newsletter',
      is_read: false,
      created_at: new Date(Date.now() - 3600 * 1000 * 10).toISOString()
    }
  ]
};
