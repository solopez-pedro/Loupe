# WordPress Architecture, Development, and Governance

## 1. Architecture Selection by Project

The Skill evaluates and selects the appropriate architecture without imposing unnecessary complexity:

```text
Does the project require continuous WebGL/3D transitions between routes?
├── YES ──► Headless WordPress (WPGraphQL + Next.js / Astro)
└── NO  ──► Does it require full visual editing by non-technical clients?
            ├── YES ──► Native Block Themes (Full Site Editing + theme.json v3)
            └── NO  ──► Hybrid Theme (PHP Templates + Custom Gutenberg Blocks)
```

---

## 2. Native Block Themes (Gutenberg + FSE)

Block themes represent the modern, modular, technical-debt-free way to build on WordPress:

### 2.1 Standard Theme File Structure
```text
my-loupe-theme/
├── configs/
│   └── theme.json             # Tokens, solid palette, and guardrails
├── parts/
│   ├── header.html            # Single semantic header
│   └── footer.html            # Footer free of generic credits
├── patterns/
│   ├── bento-grid.php         # Editorial Bento card pattern
│   └── hero-editorial.php     # Hero with solid typography
├── templates/
│   ├── index.html             # Main post loop
│   ├── single.html            # Article view with AEO microdata
│   └── page.html              # Base page template
├── functions.php              # Pattern registration and theme support
└── style.css                  # Theme metadata and reset
```

### 2.2 Registering Block Patterns in PHP
```php
<?php
/**
 * Registers custom editorial patterns for Gutenberg.
 */
add_action('init', function () {
    register_block_pattern(
        'apple-wp/bento-editorial',
        [
            'title'       => __('Editorial Bento Grid', 'apple-wp'),
            'description' => __('Asymmetric 12-column grid inspired by Apple Design', 'apple-wp'),
            'categories'  => ['featured', 'columns'],
            'content'     => '<!-- wp:group {"className":"bento-grid","layout":{"type":"default"}} -->
                <div class="wp-block-group bento-grid">
                    <!-- wp:group {"className":"bento-item bento-item--hero"} -->
                    <div class="wp-block-group bento-item bento-item--hero">
                        <!-- wp:heading {"level":2,"className":"editorial-heading"} -->
                        <h2 class="wp-block-heading editorial-heading">Technical precision without compromise</h2>
                        <!-- /wp:heading -->
                        <!-- wp:paragraph -->
                        <p>Structured design built to highlight real product value with maximum visual clarity.</p>
                        <!-- /wp:paragraph -->
                    </div>
                    <!-- /wp:group -->
                </div>
            <!-- /wp:group -->',
        ]
    );
});
```

---

## 3. Custom Block Development and Interactivity API

For interfaces requiring reactive interaction without full page reloads (view switchers, instant filters, or calculators), use the native **WordPress Interactivity API** (available since WP 6.5+):

### 3.1 `block.json` Definition (Schema v3)
```json
{
  "$schema": "https://schemas.wp.org/trunk/block.json",
  "apiVersion": 3,
  "name": "apple-wp/view-controller",
  "version": "1.0.0",
  "title": "Reading Appearance Controller",
  "category": "widgets",
  "supports": {
    "interactivity": true
  },
  "editorScript": "file:./index.js",
  "render": "file:./render.php",
  "style": "file:./style.css"
}
```

### 3.2 PHP Rendering with Reactive Directives
```php
<?php
/**
 * render.php - Block rendering with Interactivity API support
 */
?>
<div 
  data-wp-interactive="appleWpReader" 
  data-wp-context='{ "fontSize": "standard", "theme": "auto" }'
  class="apple-reader-controls"
>
  <button 
    type="button"
    class="reader-btn"
    data-wp-on--click="actions.toggleFontSize"
    data-wp-bind--aria-pressed="state.isLargeFont"
  >
    <?php esc_html_e('Toggle Text Size', 'apple-wp'); ?>
  </button>
</div>
```

---

## 4. Technical Hygiene Rules and Template Technical-Debt Elimination

Based on real defects documented across the analyzed WordPress portals, every build must strictly satisfy:

1. **Zero Menu Duplication in the DOM:** Rendering two identical navigation lists in the HTML (one for desktop and one for mobile) is prohibited. Use a single `<nav id="site-navigation" aria-label="Main navigation">` with CSS media queries for responsive visual adaptation.
2. **100% Consistent Localization (i18n):**
   * Every visible string in templates must be wrapped in internationalization functions (`__('Text', 'domain')`, `_e('Text', 'domain')`).
   * Leaving mixed or untranslated leftover strings such as `"Welcome, Login to your account"`, `"type here... Buscar"`, `"No Result"`, or `"View All Result"` is prohibited.
3. **Token Hygiene and Technical Leak Prevention:**
   * Ensure configuration files such as `ads.txt` are never accidentally injected inside the visible `<body>`.
   * Prevent raw PHP format placeholders (`%d`, `%s`) from rendering in the footer.
4. **Strict Sanitization and Escaping:**
   ```php
   // Mandatory rule: never output unescaped variables
   echo esc_html($title);
   echo esc_attr($element_id);
   echo esc_url($canonical_url);
   echo wp_kses_post($editorial_content);
   ```
5. **Inline SVG Iconography Instead of Fragile Icon Fonts:**
   * Replace icon font libraries (FontAwesome, Dashicons on the public frontend) with inline SVGs to prevent broken glyph boxes (``) on network failures.
6. **Removal of Generic Theme Credits:**
   * Strip boilerplate credits such as `"Theme by: Theme Horse"` or `"Proudly powered by WordPress"`.
