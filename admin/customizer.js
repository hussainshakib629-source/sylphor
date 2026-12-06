/**
 * SYLPHOR Admin — Complete Website Customizer
 * Brand & Logo | Header & Navigation | Hero, Rail & Sections | Footer & Social | Theme & Shipping
 */
import { saveNavigationLinks, saveSiteSettings, uploadMediaAsset } from '../js/api.js';
import { escapeHtml, showToast } from '../js/utils.js';

let activeTab = 'brand';

export function renderCustomizerView(container, ctx) {
  const s = ctx.data.settings;
  const nav = [...(ctx.data.navigation || [])];

  container.innerHTML = `
    <div class="tabs-row" id="cust-tabs">
      <button class="tab-btn ${activeTab === 'brand' ? 'is-active' : ''}" data-tab="brand" type="button">Brand &amp; Logo</button>
      <button class="tab-btn ${activeTab === 'header' ? 'is-active' : ''}" data-tab="header" type="button">Header &amp; Navigation</button>
      <button class="tab-btn ${activeTab === 'hero' ? 'is-active' : ''}" data-tab="hero" type="button">Hero, Rail &amp; Sections</button>
      <button class="tab-btn ${activeTab === 'footer' ? 'is-active' : ''}" data-tab="footer" type="button">Footer &amp; Social</button>
      <button class="tab-btn ${activeTab === 'theme' ? 'is-active' : ''}" data-tab="theme" type="button">Theme &amp; Store</button>
    </div>
    <div id="cust-panel"></div>
  `;

  container.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderCustomizerView(container, ctx);
    });
  });

  const panel = container.querySelector('#cust-panel');

  if (activeTab === 'brand') {
    panel.innerHTML = `
      <form class="admin-card" id="cust-brand-form" style="display:flex;flex-direction:column;gap:1rem;">
        <div class="admin-card-head"><h2>Brand Identity &amp; Website Logo</h2></div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">Brand Name</label>
            <input class="form-input" name="brand_name" value="${escapeHtml(s.brand_name)}">
          </div>
          <div class="form-field">
            <label class="form-label">Brand Tagline</label>
            <input class="form-input" name="brand_tagline" value="${escapeHtml(s.brand_tagline)}">
          </div>
          <div class="form-field">
            <label class="form-label">Header Logo Display Mode</label>
            <select class="form-select" name="logo_mode">
              <option value="monogram_text" ${s.logo_mode === 'monogram_text' ? 'selected' : ''}>SYLPHOR 3D Monogram + Text</option>
              <option value="custom_image" ${s.logo_mode === 'custom_image' ? 'selected' : ''}>Custom Uploaded Logo Image</option>
            </select>
          </div>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">Website Logo (Light Background)</label>
            <div class="upload-box">
              <input type="file" id="up-logo-light" accept="image/*">
              <input class="form-input" name="logo_light_url" value="${escapeHtml(s.logo_light_url)}" placeholder="Logo image URL">
            </div>
          </div>
          <div class="form-field">
            <label class="form-label">Website Logo (Dark Background)</label>
            <div class="upload-box">
              <input type="file" id="up-logo-dark" accept="image/*">
              <input class="form-input" name="logo_dark_url" value="${escapeHtml(s.logo_dark_url)}" placeholder="Dark mode logo URL">
            </div>
          </div>
          <div class="form-field">
            <label class="form-label">Favicon Icon</label>
            <div class="upload-box">
              <input type="file" id="up-favicon" accept="image/*">
              <input class="form-input" name="favicon_url" value="${escapeHtml(s.favicon_url)}" placeholder="Favicon URL">
            </div>
          </div>
        </div>

        <button class="btn btn-primary" type="submit" style="align-self:flex-start;">Save Brand &amp; Logo</button>
      </form>
    `;

    const form = panel.querySelector('#cust-brand-form');
    const wireAsset = (sel, urlName, pathKey) => {
      form.querySelector(sel).addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const res = await uploadMediaAsset('brand-assets', file, s[pathKey]);
          form.elements[urlName].value = res.url;
          s[pathKey] = res.path;
          showToast('Logo asset uploaded');
        } catch (err) {
          showToast(err.message || 'Upload failed', 'crimson');
        }
      });
    };
    wireAsset('#up-logo-light', 'logo_light_url', 'logo_light_path');
    wireAsset('#up-logo-dark', 'logo_dark_url', 'logo_dark_path');
    wireAsset('#up-favicon', 'favicon_url', 'favicon_path');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await saveSiteSettings({
        brand_name: fd.get('brand_name'),
        brand_tagline: fd.get('brand_tagline'),
        logo_mode: fd.get('logo_mode'),
        logo_light_url: fd.get('logo_light_url'),
        logo_light_path: s.logo_light_path || '',
        logo_dark_url: fd.get('logo_dark_url'),
        logo_dark_path: s.logo_dark_path || '',
        favicon_url: fd.get('favicon_url'),
        favicon_path: s.favicon_path || ''
      });
      showToast('Brand & Logo saved');
      await ctx.reload();
    });
    return;
  }

  if (activeTab === 'header') {
    panel.innerHTML = `
      <form class="admin-card" id="cust-header-form" style="display:flex;flex-direction:column;gap:1rem;">
        <div class="admin-card-head"><h2>Header, Announcement Bar &amp; Navigation Links</h2></div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">Announcement Bar Text</label>
            <input class="form-input" name="announcement_text" value="${escapeHtml(s.announcement_text)}">
          </div>
          <div class="form-field">
            <label class="form-label">Bag Button Label</label>
            <input class="form-input" name="header_bag_label" value="${escapeHtml(s.header_bag_label)}">
          </div>
        </div>
        <div style="display:flex;gap:1.25rem;flex-wrap:wrap;">
          <label><input type="checkbox" name="announcement_enabled" ${s.announcement_enabled ? 'checked' : ''}> Show Announcement Bar</label>
          <label><input type="checkbox" name="header_sticky" ${s.header_sticky !== false ? 'checked' : ''}> Sticky Header</label>
          <label><input type="checkbox" name="header_show_search" ${s.header_show_search !== false ? 'checked' : ''}> Show Search Button</label>
        </div>

        <hr style="border:none;border-top:1px solid var(--border-color);width:100%;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:0.84rem;text-transform:uppercase;letter-spacing:0.08em;">Header Navigation Links</strong>
          <button class="btn btn-outline btn-sm" id="add-nav-link-btn" type="button">+ Add Link</button>
        </div>
        <div id="nav-links-editor" style="display:flex;flex-direction:column;gap:0.6rem;"></div>

        <button class="btn btn-primary" type="submit" style="align-self:flex-start;">Save Header &amp; Navigation</button>
      </form>
    `;

    const navEditor = panel.querySelector('#nav-links-editor');
    function drawNavRows() {
      navEditor.innerHTML = nav
        .map(
          (item, idx) => `
          <div style="display:grid;grid-template-columns:1fr 1fr auto auto;gap:0.5rem;align-items:center;">
            <input class="form-input" data-nav-label="${idx}" value="${escapeHtml(item.label)}" placeholder="Label">
            <input class="form-input" data-nav-href="${idx}" value="${escapeHtml(item.href)}" placeholder="#section or URL">
            <label style="font-size:0.78rem;"><input type="checkbox" data-nav-vis="${idx}" ${item.is_visible !== false ? 'checked' : ''}> Visible</label>
            <button class="btn btn-outline btn-sm" type="button" data-nav-del="${idx}" style="color:var(--accent-crimson);">&times;</button>
          </div>
        `
        )
        .join('');
      navEditor.querySelectorAll('[data-nav-label]').forEach((el) => {
        el.addEventListener('input', (e) => {
          nav[Number(el.dataset.navLabel)].label = e.target.value;
        });
      });
      navEditor.querySelectorAll('[data-nav-href]').forEach((el) => {
        el.addEventListener('input', (e) => {
          nav[Number(el.dataset.navHref)].href = e.target.value;
        });
      });
      navEditor.querySelectorAll('[data-nav-vis]').forEach((el) => {
        el.addEventListener('change', (e) => {
          nav[Number(el.dataset.navVis)].is_visible = e.target.checked;
        });
      });
      navEditor.querySelectorAll('[data-nav-del]').forEach((el) => {
        el.addEventListener('click', () => {
          nav.splice(Number(el.dataset.navDel), 1);
          drawNavRows();
        });
      });
    }
    drawNavRows();

    panel.querySelector('#add-nav-link-btn').addEventListener('click', () => {
      nav.push({ label: 'New Link', href: '#collection', is_visible: true });
      drawNavRows();
    });

    panel.querySelector('#cust-header-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      await saveSiteSettings({
        announcement_text: form.elements.announcement_text.value,
        header_bag_label: form.elements.header_bag_label.value,
        announcement_enabled: form.elements.announcement_enabled.checked,
        header_sticky: form.elements.header_sticky.checked,
        header_show_search: form.elements.header_show_search.checked
      });
      await saveNavigationLinks(nav.filter((n) => n.label.trim()));
      showToast('Header & Navigation saved');
      await ctx.reload();
    });
    return;
  }

  if (activeTab === 'hero') {
    const vis = s.section_visibility || {};
    panel.innerHTML = `
      <form class="admin-card" id="cust-hero-form" style="display:flex;flex-direction:column;gap:1rem;">
        <div class="admin-card-head"><h2>Hero, 3D Rail, Atelier &amp; Section Visibility</h2></div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Hero Badge</label><input class="form-input" name="hero_badge" value="${escapeHtml(s.hero_badge)}"></div>
          <div class="form-field"><label class="form-label">Hero Headline</label><input class="form-input" name="hero_title" value="${escapeHtml(s.hero_title)}"></div>
          <div class="form-field"><label class="form-label">Primary CTA</label><input class="form-input" name="hero_cta_primary" value="${escapeHtml(s.hero_cta_primary)}"></div>
          <div class="form-field"><label class="form-label">Secondary CTA</label><input class="form-input" name="hero_cta_secondary" value="${escapeHtml(s.hero_cta_secondary)}"></div>
          <div class="form-field"><label class="form-label">Lookbook Next Pill</label><input class="form-input" name="lookbook_next_label" value="${escapeHtml(s.lookbook_next_label)}"></div>
          <div class="form-field"><label class="form-label">3D Rail Focus Badge</label><input class="form-input" name="rail_badge_label" value="${escapeHtml(s.rail_badge_label)}"></div>
        </div>
        <div class="form-field"><label class="form-label">Hero Subtitle</label><textarea class="form-textarea" name="hero_subtitle">${escapeHtml(s.hero_subtitle)}</textarea></div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">3D Rail Section Title</label><input class="form-input" name="rail_title" value="${escapeHtml(s.rail_title)}"></div>
          <div class="form-field"><label class="form-label">Collection Section Title</label><input class="form-input" name="collection_title" value="${escapeHtml(s.collection_title)}"></div>
        </div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Atelier Badge</label><input class="form-input" name="atelier_badge" value="${escapeHtml(s.atelier_badge)}"></div>
          <div class="form-field"><label class="form-label">Atelier Heading</label><input class="form-input" name="atelier_title" value="${escapeHtml(s.atelier_title)}"></div>
        </div>
        <div class="form-field"><label class="form-label">Atelier Story Copy</label><textarea class="form-textarea" name="atelier_body">${escapeHtml(s.atelier_body)}</textarea></div>
        <div class="form-field">
          <label class="form-label">Atelier Photo</label>
          <div class="upload-box">
            <input type="file" id="up-atelier" accept="image/*">
            <input class="form-input" name="atelier_image_url" value="${escapeHtml(s.atelier_image_url)}">
          </div>
        </div>

        <strong style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.08em;">Section Visibility</strong>
        <div style="display:flex;gap:1rem;flex-wrap:wrap;font-size:0.85rem;">
          <label><input type="checkbox" name="vis_hero_lookbook" ${vis.hero_lookbook !== false ? 'checked' : ''}> Hero &amp; Lookbook</label>
          <label><input type="checkbox" name="vis_the_rail" ${vis.the_rail !== false ? 'checked' : ''}> The 3D Rail</label>
          <label><input type="checkbox" name="vis_collection_grid" ${vis.collection_grid !== false ? 'checked' : ''}> Collection Grid</label>
          <label><input type="checkbox" name="vis_atelier_story" ${vis.atelier_story !== false ? 'checked' : ''}> Atelier Story</label>
          <label><input type="checkbox" name="vis_newsletter" ${vis.newsletter !== false ? 'checked' : ''}> Newsletter</label>
          <label><input type="checkbox" name="vis_footer" ${vis.footer !== false ? 'checked' : ''}> Footer</label>
        </div>

        <button class="btn btn-primary" type="submit" style="align-self:flex-start;">Save Sections &amp; Hero</button>
      </form>
    `;

    const form = panel.querySelector('#cust-hero-form');
    form.querySelector('#up-atelier').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const res = await uploadMediaAsset('brand-assets', f, s.atelier_image_path);
      form.elements.atelier_image_url.value = res.url;
      s.atelier_image_path = res.path;
      showToast('Atelier image uploaded');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await saveSiteSettings({
        hero_badge: fd.get('hero_badge'),
        hero_title: fd.get('hero_title'),
        hero_subtitle: fd.get('hero_subtitle'),
        hero_cta_primary: fd.get('hero_cta_primary'),
        hero_cta_secondary: fd.get('hero_cta_secondary'),
        lookbook_next_label: fd.get('lookbook_next_label'),
        rail_badge_label: fd.get('rail_badge_label'),
        rail_title: fd.get('rail_title'),
        collection_title: fd.get('collection_title'),
        atelier_badge: fd.get('atelier_badge'),
        atelier_title: fd.get('atelier_title'),
        atelier_body: fd.get('atelier_body'),
        atelier_image_url: fd.get('atelier_image_url'),
        atelier_image_path: s.atelier_image_path || '',
        section_visibility: {
          announcement: s.announcement_enabled,
          hero_lookbook: form.elements.vis_hero_lookbook.checked,
          the_rail: form.elements.vis_the_rail.checked,
          collection_grid: form.elements.vis_collection_grid.checked,
          atelier_story: form.elements.vis_atelier_story.checked,
          newsletter: form.elements.vis_newsletter.checked,
          footer: form.elements.vis_footer.checked
        }
      });
      showToast('Hero & Sections updated');
      await ctx.reload();
    });
    return;
  }

  if (activeTab === 'footer') {
    const soc = s.social_links || {};
    panel.innerHTML = `
      <form class="admin-card" id="cust-footer-form" style="display:flex;flex-direction:column;gap:1rem;">
        <div class="admin-card-head"><h2>Footer Content, Links &amp; Socials</h2></div>
        <div class="form-field"><label class="form-label">Footer Brand Bio</label><textarea class="form-textarea" name="footer_bio">${escapeHtml(s.footer_bio)}</textarea></div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Contact Email</label><input class="form-input" name="footer_email" value="${escapeHtml(s.footer_email)}"></div>
          <div class="form-field"><label class="form-label">Phone</label><input class="form-input" name="footer_phone" value="${escapeHtml(s.footer_phone)}"></div>
          <div class="form-field"><label class="form-label">Atelier Address</label><input class="form-input" name="footer_address" value="${escapeHtml(s.footer_address)}"></div>
        </div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Instagram URL</label><input class="form-input" name="instagram" value="${escapeHtml(soc.instagram || '')}"></div>
          <div class="form-field"><label class="form-label">TikTok URL</label><input class="form-input" name="tiktok" value="${escapeHtml(soc.tiktok || '')}"></div>
          <div class="form-field"><label class="form-label">YouTube URL</label><input class="form-input" name="youtube" value="${escapeHtml(soc.youtube || '')}"></div>
          <div class="form-field"><label class="form-label">Pinterest URL</label><input class="form-input" name="pinterest" value="${escapeHtml(soc.pinterest || '')}"></div>
        </div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Newsletter Heading</label><input class="form-input" name="newsletter_title" value="${escapeHtml(s.newsletter_title)}"></div>
          <div class="form-field"><label class="form-label">Copyright Line</label><input class="form-input" name="footer_copyright" value="${escapeHtml(s.footer_copyright)}"></div>
        </div>
        <div class="form-field">
          <label class="form-label">Footer Columns JSON (Title &amp; Links)</label>
          <textarea class="form-textarea" name="footer_columns" style="font-family:monospace;min-height:140px;">${escapeHtml(JSON.stringify(s.footer_columns || [], null, 2))}</textarea>
        </div>
        <button class="btn btn-primary" type="submit" style="align-self:flex-start;">Save Footer</button>
      </form>
    `;
    panel.querySelector('#cust-footer-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      let cols = s.footer_columns;
      try {
        cols = JSON.parse(fd.get('footer_columns'));
      } catch {
        showToast('Invalid JSON in Footer Columns', 'crimson');
        return;
      }
      await saveSiteSettings({
        footer_bio: fd.get('footer_bio'),
        footer_email: fd.get('footer_email'),
        footer_phone: fd.get('footer_phone'),
        footer_address: fd.get('footer_address'),
        newsletter_title: fd.get('newsletter_title'),
        footer_copyright: fd.get('footer_copyright'),
        social_links: {
          instagram: fd.get('instagram'),
          tiktok: fd.get('tiktok'),
          youtube: fd.get('youtube'),
          pinterest: fd.get('pinterest')
        },
        footer_columns: cols
      });
      showToast('Footer settings saved');
      await ctx.reload();
    });
    return;
  }

  // Theme & Store Tab
  const t = s.theme_tokens || {};
  panel.innerHTML = `
    <form class="admin-card" id="cust-theme-form" style="display:flex;flex-direction:column;gap:1rem;">
      <div class="admin-card-head"><h2>Theme Palette, Currency &amp; Shipping</h2></div>
      <div class="form-grid">
        <div class="form-field"><label class="form-label">Gallery Background</label><input class="form-input" type="color" name="bgPrimary" value="${escapeHtml(t.bgPrimary || '#F6F5F2')}"></div>
        <div class="form-field"><label class="form-label">Canvas Contrast</label><input class="form-input" type="color" name="bgCanvas" value="${escapeHtml(t.bgCanvas || '#EAE7E1')}"></div>
        <div class="form-field"><label class="form-label">Card Surface</label><input class="form-input" type="color" name="surfaceWhite" value="${escapeHtml(t.surfaceWhite || '#FFFFFF')}"></div>
        <div class="form-field"><label class="form-label">Deep Charcoal Ink</label><input class="form-input" type="color" name="textPrimary" value="${escapeHtml(t.textPrimary || '#141414')}"></div>
        <div class="form-field"><label class="form-label">Crimson Accent</label><input class="form-input" type="color" name="accentCrimson" value="${escapeHtml(t.accentCrimson || '#B91C1C')}"></div>
      </div>
      <div class="form-grid">
        <div class="form-field"><label class="form-label">Currency Symbol</label><input class="form-input" name="currency_symbol" value="${escapeHtml(s.currency_symbol || '$')}"></div>
        <div class="form-field"><label class="form-label">Standard Shipping Fee</label><input class="form-input" type="number" step="0.01" name="shipping_fee" value="${escapeHtml(s.shipping_fee ?? 25)}"></div>
        <div class="form-field"><label class="form-label">Free Shipping Over</label><input class="form-input" type="number" step="0.01" name="free_shipping_threshold" value="${escapeHtml(s.free_shipping_threshold ?? 450)}"></div>
      </div>
      <button class="btn btn-primary" type="submit" style="align-self:flex-start;">Save Theme &amp; Store</button>
    </form>
  `;
  panel.querySelector('#cust-theme-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await saveSiteSettings({
      currency_symbol: fd.get('currency_symbol'),
      shipping_fee: Number(fd.get('shipping_fee')),
      free_shipping_threshold: Number(fd.get('free_shipping_threshold')),
      theme_tokens: {
        ...t,
        bgPrimary: fd.get('bgPrimary'),
        bgCanvas: fd.get('bgCanvas'),
        surfaceWhite: fd.get('surfaceWhite'),
        textPrimary: fd.get('textPrimary'),
        accentCrimson: fd.get('accentCrimson')
      }
    });
    showToast('Theme & Store settings saved');
    await ctx.reload();
  });
}
