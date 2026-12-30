# Comprehensive Search Engine Optimization (SEO)

## 1. Semantic Architecture and Heading Hierarchy (H1–H6)

Content architecture must be structured as a continuous logical document:
1. **A Single H1 per Page:** Reserved exclusively for the main content title or core value proposition.
2. **Strict Sequence Without Skips:** Jumping from `H2` to `H4` or downgrading headlines to `H5`/`H6` solely for aesthetic or font-size reasons is prohibited (a structural defect observed across audited digital media portals).
3. **Use CSS Classes for Sizing:** The semantic level (`H1–H6`) defines the hierarchy for search engines; the CSS class (`.text-headline`, `.text-caption`) controls the visual size.

---

## 2. Structured Data JSON-LD Templates (Schema.org)

All content must include native JSON-LD markup in the `<head>` to facilitate indexing and entity understanding:

### 2.1 Editorial Article / News (`NewsArticle` / `Article`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://example.com/modern-web-architecture-analysis"
  },
  "headline": "Architecture and Digital Art Direction for the Modern Web",
  "description": "Comprehensive analysis of high-craft design principles, technical integration, and elimination of generic AI patterns.",
  "image": [
    "https://example.com/wp-content/uploads/2026/cover-16x9.webp",
    "https://example.com/wp-content/uploads/2026/cover-4x3.webp"
  ],
  "datePublished": "2026-10-21T09:00:00-03:00",
  "dateModified": "2026-10-21T10:30:00-03:00",
  "author": {
    "@type": "Person",
    "name": "Loupe Editorial Team",
    "jobTitle": "Lead Digital Architect",
    "url": "https://example.com/author/editorial-team"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Loupe",
    "logo": {
      "@type": "ImageObject",
      "url": "https://example.com/assets/logo.png"
    }
  }
}
</script>
```

### 2.2 Semantic Breadcrumbs (`BreadcrumbList`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://example.com"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Web Engineering",
      "item": "https://example.com/engineering"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Optical Architecture",
      "item": "https://example.com/engineering/optical-architecture"
    }
  ]
}
</script>
```

---

## 3. Technical SEO, Crawling, and URL Hygiene

1. **Absolute, Self-Referencing Canonical URLs:**
   ```html
   <link rel="canonical" href="https://example.com/section/original-article" />
   ```
2. **Prohibition of Empty Links and Opaque Shorteners:**
   * Replace any `<a href="javascript:void(0);">` with `<button type="button">`.
   * For internal links and share buttons, use the full domain URL instead of shorteners like `tinyurl.com` or intermediate redirects.
3. **WordPress Taxonomy Hygiene:**
   * Prohibit duplicate tags caused by capitalization or pluralization (`pharmacists`, `Pharmacists`, `pharmacist`). Taxonomies must be automatically normalized to lowercase singular form in the database.
4. **Canonical `robots.txt` File:**
   ```text
   User-agent: *
   Disallow: /wp-admin/
   Allow: /wp-admin/admin-ajax.php
   
   Sitemap: https://example.com/sitemap_index.xml
   ```
