# Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO)

## 1. Core Principle and Ethical Rule
AEO and GEO do not replace traditional technical SEO; they complement it by structuring information so that LLM models and answer engines can extract, understand, and cite data unambiguously.

**Prohibition of Misleading Promises:** Promising guaranteed citations or appearances in ChatGPT, Perplexity, Gemini, or Google AI Overviews is strictly forbidden. Every optimization must be grounded in rigorous entity structuring, verifiable facts, and standard metadata.

---

## 2. AEO (Answer Engine Optimization): Direct-Answer Formats

Answer engines favor content that resolves a specific question immediately before expanding into deeper analytical detail:

### 2.1 Headings Phrased as Real Questions
Design `<h2>` or `<h3>` subheadings using the exact phrasing users type in conversational searches:
* *Correct example:* `<h2>What are the legal requirements for operating an automated healthcare system?</h2>`
* *Incorrect generic example:* `<h2>Requirements and regulations</h2>`

### 2.2 Verified Answer Capsule (Executive Summary)
At the beginning of the content, insert a highlighted block of 45 to 65 words that directly answers what, how, and why:

```html
<section class="aeo-summary-capsule" aria-labelledby="summary-title">
  <div class="capsule-header">
    <h3 id="summary-title">Verified Summary</h3>
    <span class="capsule-badge">Author Reviewed</span>
  </div>
  <p class="capsule-text">
    Automated clinical dispensing systems reduce inventory discrepancies and streamline hospital information workflows. Implementing them requires software interoperability, daily validation of physical versus virtual stock, and ongoing training for operating staff.
  </p>
</section>
```

### 2.3 Multi-Parameter Semantic Comparison Tables
Structure complex comparisons using accessible tables that crawlers can parse into clean data tables:

```html
<div class="table-responsive-wrapper">
  <table class="comparative-table">
    <caption class="sr-only">Comparison of Operating Parameters</caption>
    <thead>
      <tr>
        <th scope="col">Operating Parameter</th>
        <th scope="col">Current Framework</th>
        <th scope="col">Proposed Standard</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Discrepancy Logging</th>
        <td>Manual monthly audit</td>
        <td>Automated daily monitoring with full traceability</td>
      </tr>
      <tr>
        <th scope="row">Interoperability</th>
        <td>Department-siloed systems</td>
        <td>Bidirectional integration via clinical API</td>
      </tr>
    </tbody>
  </table>
</div>
```

---

## 3. GEO (Generative Engine Optimization): Entities, Authority, and E-E-A-T

Generative engines build their answers from knowledge graphs and trust relationships between entities.

### 3.1 Identification and Wikidata Linking (`sameAs`)
To prevent ambiguity in the names of people, organizations, or technical concepts, link the entity to global knowledge bases in JSON-LD:

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Loupe",
  "url": "https://solopez-pedro.github.io/Loupe/",
  "sameAs": [
    "https://github.com/solopez-pedro/Loupe"
  ],
  "knowsAbout": [
    "Web Architecture",
    "Apple Design Guidelines",
    "WordPress Full Site Editing",
    "Anti-AI Design Systems"
  ]
}
```

### 3.2 Structured Numbered Bibliographic References Section
Back every technical claim or quantitative figure with links to official primary sources (regulatory bodies, academic documentation, or ISO standards):

```html
<section class="editorial-references" aria-label="References and Official Sources">
  <h2>Bibliographic References and Primary Sources</h2>
  <ol class="references-list">
    <li id="ref-1">
      <cite>Ministry of Health of Chile (MINSAL).</cite> 
      Technical Standard No. 147 on Good Dispensing Practices. 
      <a href="https://www.minsal.cl" target="_blank" rel="noopener noreferrer">[Official Link]</a>
    </li>
    <li id="ref-2">
      <cite>World Health Organization (WHO/PAHO).</cite> 
      Guide to Safe Management of Health Technologies.
      <a href="https://www.who.int" target="_blank" rel="noopener noreferrer">[Primary Source]</a>
    </li>
  </ol>
</section>
```

### 3.3 E-E-A-T Transparency and AI Usage Disclosure
Following best practices from reputable newsrooms (such as the model documented by BioBioChile):
* If an artificial intelligence tool is used to assist in drafting or summarizing content, **explicitly disclose it to the user**:
  > *"Summary assisted by analytical technology and fully reviewed and validated by the human editorial team."*
* Provide visible links to the **Editorial Policy**, **Corrections Page**, **Editorial Team**, and **Disclaimers**.

---

## 4. LLMO (Large Language Model Optimization): Protocol for Generative Engines

To help ChatGPT, Gemini, Perplexity, or Google AI Overviews recognize a website as a trustworthy source and cite it in their responses, the Skill requires implementing these 4 actions:

### 4.1 Allow Crawling and Publish AI-Ready Files
1. **`robots.txt` Configuration for Generative Models:**
   Verify that the server does not block AI crawlers. Explicitly allow:
   ```text
   User-agent: GPTBot
   Allow: /

   User-agent: Google-Extended
   Allow: /

   User-agent: PerplexityBot
   Allow: /

   User-agent: ClaudeBot
   Allow: /

   User-agent: CCBot
   Allow: /
   ```
2. **Mandatory Publication of `llms.txt`:**
   Publish a structured Markdown summary at the site root (`/llms.txt`) detailing what the site covers, its value proposition, architecture, and key links so LLMs can grasp the project context in milliseconds.

### 4.2 "Citable-First" Writing and Formatting
Generative models synthesize information from direct, structured blocks:
* **Direct Answers Up Front:** Place the answer or conclusion within the first **2 to 4 sentences** of each section before diving into analytical detail.
* **Conversational Headings:** Write `<h2>` and `<h3>` titles as explicit natural-language questions (e.g., *"How does..."*, *"What are the requirements for..."*).
* **Modular, Easy-to-Synthesize Structures:** Organize data using comparison tables, numbered lists, semantic definitions (`<dl><dt><dd>`), and FAQ blocks (`FAQPage`).

### 4.3 Comprehensive JSON-LD Structured Data Schemas
Implement Schema Markup according to content type:
* `SoftwareApplication` / `Product` for applications and tools.
* `FAQPage` for extractable direct questions and answers.
* `Article` / `NewsArticle` with `Person` authorship and `Organization` publisher.
* `HowTo` for step-by-step procedural guides.

### 4.4 E-E-A-T Authority with Concrete Data and Figures
* Generative engines prioritize content containing verifiable statistics, percentages, official regulations, and dated references.
* Maintain strict consistency in naming brands, products, and authors across the entire website.
