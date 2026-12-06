/**
 * SYLPHOR — Studio Garment & Lookbook Catalog Defaults
 * Uses real studio-lit hanging garments (front & back), 360° spin GIFs,
 * and editorial fashion lookbook photography.
 */

export function createGarmentIllustration(type = 'coat') {
  const valid = ['coat', 'hoodie', 'dress', 'sweater', 'shirt', 'trousers', 'tee'];
  const slug = valid.includes(type) ? type : 'coat';
  return `./assets/images/${slug}-front.png`;
}

export function createLookbookIllustration(index = 0) {
  const idx = ((index % 3) + 3) % 3 + 1;
  return `./assets/images/lookbook-${idx}.jpg`;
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
    hero_badge: 'COLLECTION 2027 · LOOKBOOK',
    hero_title: 'Architectural Silhouettes in Motion.',
    hero_subtitle:
      'Explore garments suspended on our interactive 3D studio rail. Inspect every cut in 360 degrees before placing it in your bag.',
    hero_cta_primary: 'ENTER 3D RAIL',
    hero_cta_secondary: 'VIEW COLLECTION',
    lookbook_next_label: 'NEXT',
    rail_badge_label: 'VIEW',
    rail_title: 'The Rail',
    rail_subtitle:
      'Drag, swipe, or scroll across the brushed steel rail. Tap any garment to rotate 360°, change colors, or view its spin GIF.',
    inspector_title: '3D GARMENT INSPECTOR',
    collection_title: 'CURATED ARCHIVE',
    collection_subtitle:
      'Precision-cut wardrobe essentials engineered for movement, depth, and longevity.',
    atelier_badge: 'THE MAISON',
    atelier_title: 'Tailored for Three Dimensions.',
    atelier_body:
      'Every SYLPHOR piece is photographed front and back on natural cedar hangers, fitted with 360-degree rotation and fabric drape preview, and crafted in small numbered runs.',
    atelier_image_url: './assets/images/lookbook-1.jpg',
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
      front_image_url: './assets/images/coat-front.png',
      back_image_url: './assets/images/coat-back.png',
      spin_gif_url: './assets/images/coat-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Camel Taupe', hex: '#A48262' },
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Crimson', hex: '#B91C1C' },
        { name: 'Slate Navy', hex: '#28384D' }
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
        'Boxy heavyweight organic cotton fleece hoodie with double-lined sculpted hood, kangaroo pocket, and ribbed cuffs.',
      fabric_care: '480 GSM Organic Cotton Fleece · Cold Gentle Wash',
      front_image_url: './assets/images/hoodie-front.png',
      back_image_url: './assets/images/hoodie-back.png',
      spin_gif_url: './assets/images/hoodie-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Terracotta Rust', hex: '#9D4A33' },
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Heather Slate', hex: '#6B6D70' },
        { name: 'Forest Olive', hex: '#3F4B3B' }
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
        'Bias-cut liquid mulberry silk slip dress with sculpted cowl neckline, open back, and delicate spaghetti straps.',
      fabric_care: '100% 22-Momme Mulberry Silk · Dry Clean Only',
      front_image_url: './assets/images/dress-front.png',
      back_image_url: './assets/images/dress-back.png',
      spin_gif_url: './assets/images/dress-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Sylphor Crimson', hex: '#8F1622' },
        { name: 'Obsidian', hex: '#141414' },
        { name: 'Champagne Pearl', hex: '#D8CFC2' }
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
      status: 'live_3d',
      garment_type: 'sweater',
      description:
        'Relaxed crew-neck knit spun from fine Mongolian cashmere with ribbed architectural cuffs and dropped shoulder seam.',
      fabric_care: '100% Grade-A Cashmere · Hand Wash Cold',
      front_image_url: './assets/images/sweater-front.png',
      back_image_url: './assets/images/sweater-back.png',
      spin_gif_url: './assets/images/sweater-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Oatmeal Heather', hex: '#DED5C8' },
        { name: 'Charcoal', hex: '#2A2A2A' },
        { name: 'Camel', hex: '#A8896C' },
        { name: 'Crimson', hex: '#9E1B1B' }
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
      front_image_url: './assets/images/shirt-front.png',
      back_image_url: './assets/images/shirt-back.png',
      spin_gif_url: './assets/images/shirt-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Gallery White', hex: '#F2EFEA' },
        { name: 'Ice Blue', hex: '#B9CBE0' },
        { name: 'Obsidian', hex: '#141414' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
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
      status: 'live_3d',
      garment_type: 'trousers',
      description:
        'High-waisted double-pleated wide-leg trousers cut from fluid Japanese wool-gabardine with crisp front crease.',
      fabric_care: '100% Japanese Wool Gabardine · Dry Clean',
      front_image_url: './assets/images/trousers-front.png',
      back_image_url: './assets/images/trousers-back.png',
      spin_gif_url: './assets/images/trousers-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Obsidian', hex: '#181818' },
        { name: 'Espresso', hex: '#4A3931' },
        { name: 'Warm Stone', hex: '#B8B0A2' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 6
    },
    {
      id: 'prod-tee-7',
      slug: 'sylphor-heavyweight-tee',
      name: 'SYLPHOR 27 Heavyweight Tee',
      category: 'Tops',
      price: 190,
      compare_at_price: null,
      stock: 42,
      status: 'live_3d',
      garment_type: 'tee',
      description:
        '320 GSM ringspun combed cotton tee with subtle chest mark and bold SYLPHOR 27 architectural back typography.',
      fabric_care: '100% Organic Ringspun Cotton · Dropped Shoulder',
      front_image_url: './assets/images/tee-front.png',
      back_image_url: './assets/images/tee-back.png',
      spin_gif_url: './assets/images/tee-360.gif',
      model_3d_url: '',
      colors: [
        { name: 'Heather Ash', hex: '#A8AAAD' },
        { name: 'Cobalt Royal', hex: '#2251A8' },
        { name: 'Burnt Rust', hex: '#C65322' },
        { name: 'Obsidian', hex: '#1A1A1A' }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      show_on_rail: true,
      is_featured: true,
      is_published: true,
      display_order: 7
    }
  ],
  lookbooks: [
    {
      id: 'lb-1',
      title: 'Look 01 — Monolith Tailoring',
      season: 'WINTER ARCHIVE 27',
      subtitle:
        'Structured camel virgin wool paired with fine oatmeal cashmere and wide-pleat gabardine trousers.',
      model_image_url: './assets/images/lookbook-1.jpg',
      cta_label: 'NEXT',
      display_order: 1,
      is_published: true,
      product_ids: ['prod-coat-1', 'prod-sweater-4', 'prod-trousers-6']
    },
    {
      id: 'lb-2',
      title: 'Look 02 — Sculpted Street Atelier',
      season: 'WINTER ARCHIVE 27',
      subtitle:
        '480 GSM terracotta organic fleece layered beneath crisp architectural poplin and obsidian tailoring.',
      model_image_url: './assets/images/lookbook-2.jpg',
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
      model_image_url: './assets/images/lookbook-3.jpg',
      cta_label: 'NEXT',
      display_order: 3,
      is_published: true,
      product_ids: ['prod-dress-3', 'prod-coat-1', 'prod-tee-7']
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
      subtotal: 890,
      shipping_fee: 0,
      total: 890,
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
