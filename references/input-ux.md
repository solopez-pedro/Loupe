# Data Input Standard: Live Numeric Formatting & Non-Destructive Placeholders

## 1. Data-Capture Engineering Philosophy

A form field is not a text box: it is a contract between what the user thinks and what the system stores. There is one rule, with zero exceptions:

> **The user enters raw data; the interface displays it formatted. Never ask the user to format anything.**

If someone has to type `2000` to pay twenty thousand pesos, the interface is failing. They must see `20.000` as they type—without pressing anything, without leaving the field, and without the caret jumping.

The second principle is symmetric: **an example is never a value**. An example hint appears in the background, is not written into the field value, and therefore never has to be deleted before typing.

The third is domain-driven: **if a field only accepts numbers, the field accepts nothing else**. Not letters, not symbols, not spaces—not even for a split second. And that constraint holds during typing, pasting, dragging, and autofilling, not just the happy path.

---

## 2. Rule 1: Live Numeric Formatting (Thousands Separator)

### 2.1 Mandatory Behavior

| Requirement | Expected Behavior |
| :--- | :--- |
| **While typing** | The thousands separator appears in real time: `2` → `20` → `200` → `2.000` → `20.000`. |
| **When editing in the middle** | The caret stays where the user left it; it never jumps to the end of the field. |
| **When pasting** | A pasted value (`20000`, `20.000`, `$ 20.000`, `20,000`) is normalized and displayed in canonical format. |
| **When submitting** | The backend receives the raw value (`20000`), never the formatted value with separators. |
| **When reloading** | The stored value is re-formatted for display. |
| **Locale** | The separator is determined by the project locale, not a hardcoded constant. |

### 2.2 Separators by Locale

| Locale | Displayed Value | Thousands Separator | Decimal Separator |
| :--- | :--- | :--- | :--- |
| `es-CL`, `es-ES`, `de-DE`, `pt-BR` | `20.000` | period | comma |
| `en-US`, `en-GB`, `zh-CN` | `20,000` | comma | period |
| `fr-FR` | `20 000` | narrow space | comma |

The locale is declared once in the project (token, config, or `document.documentElement.lang`) and consumed by all formatters. Calling `toLocaleString()` without an explicit argument is a defect: it depends on the visitor's browser and yields inconsistent formats on the same page.

### 2.3 Absolute Prohibitions

* **Forbidden: `type="number"` for currency, quantities, or any formattable value.** It does not accept thousands separators, the mouse wheel alters the value unintentionally, decimal formatting depends on the OS locale, and `value` returns an empty string on invalid input. Use `type="text"` with `inputmode="numeric"`.
* **Forbidden: formatting only on `blur`.** Users must see formatting while typing, not discover it after leaving the field.
* **Forbidden: rewriting `value` without restoring the caret.** This is the #1 cause of inputs that "eat" keystrokes.
* **Forbidden: sending the formatted value to the server.** `20.000` is not a number; send the raw value and validate server-side.
* **Forbidden: using `Number()` on values that may exceed `2^53`.** Grouping operates on the digit string, never on a floating-point number.

### 2.4 Canonical Implementation (Precision-Safe & Caret-Safe)

```html
<label for="amount">Transfer amount</label>
<input
  id="amount"
  type="text"
  inputmode="numeric"
  autocomplete="off"
  placeholder="e.g., 20,000"
  aria-describedby="amount-format"
/>
<p id="amount-format" class="field-hint">Numbers only. Thousands separators are added automatically.</p>
<input type="hidden" name="amount" id="amount-raw" />
```

```js
// The separator comes from the document locale, never a literal constant.
const LOCALE = document.documentElement.lang || 'en-US';
const THOUSANDS_SEP = new Intl.NumberFormat(LOCALE).format(12345).replace(/\d/g, '');

// Groups the digit string without converting to Number: zero precision loss.
function groupDigits(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEP);
}

// Normalizes any input (paste, autofill, initial value) to pure digits.
function toDigits(text) {
  return text.replace(/[^\d]/g, '');
}

function formatLive(input, rawField) {
  const prevValue = input.value;
  const prevCaret = input.selectionStart ?? prevValue.length;

  // How many digits preceded the caret: the stable anchor, not character index.
  const digitsBeforeCaret = toDigits(prevValue.slice(0, prevCaret)).length;

  const digits = toDigits(prevValue);
  const formatted = groupDigits(digits);

  if (formatted !== prevValue) {
    input.value = formatted;
  }

  // Restores the caret by counting digits, not string indices.
  let position = 0;
  let counted = 0;
  while (position < input.value.length && counted < digitsBeforeCaret) {
    if (/\d/.test(input.value[position])) counted++;
    position++;
  }
  input.setSelectionRange(position, position);

  rawField.value = digits; // payload sent to the server
}

const input = document.getElementById('amount');
const rawField = document.getElementById('amount-raw');

input.addEventListener('input', () => formatLive(input, rawField));
input.addEventListener('paste', () => {
  // Let the browser insert the pasted text, then normalize.
  requestAnimationFrame(() => formatLive(input, rawField));
});
```

### 2.5 Decimal Values

When the field accepts decimals, split off the fractional part first and group only the integer part:

```js
function formatDecimal(text, locale) {
  const clean = text.replace(/[^\d.,]/g, '');
  const decimalSep = new Intl.NumberFormat(locale).format(1.1).replace(/\d/g, '');
  const [integerPart, ...rest] = clean.split(decimalSep);
  const decimals = rest.join('').slice(0, 2);
  const groupedInteger = groupDigits(integerPart);
  return rest.length ? `${groupedInteger}${decimalSep}${decimals}` : groupedInteger;
}
```

The number of decimal places is fixed by the domain (2 for currency, 0 for quantities, 3 for weight), never by whatever the user types.

### 2.6 Accessibility of Numeric Fields

* `inputmode="numeric"` opens the numeric keypad on mobile without the pitfalls of `type="number"`.
* `aria-describedby` points to a visible hint describing the expected format.
* A visible `<label>` is never replaced by a placeholder.
* A formatting update must not trigger screen-reader announcements on every keystroke: never place `aria-live` on the field's live value.

---

## 3. Rule 2: Numeric-Only Input Restriction

### 3.1 Mandatory Behavior

| Situation | Expected Behavior |
| :--- | :--- |
| **Typing a letter or symbol** | The character never appears in the field, not even transiently. |
| **Pasting mixed text** | `abc123` inserts `123`; everything else is discarded without corrupting the existing value. |
| **Dragging text into the field** | Applies the same normalization as pasting. |
| **Autofill or voice dictation** | The resulting value is normalized before settling in the field. |
| **While typing** | No per-keystroke error messages: rejection is silent. |
| **On blur or submit** | If the value is invalid or incomplete, communicate once with `aria-invalid`. |
| **On the server** | Always validate type and range, even after client-side filtering. |

### 3.2 The Four Layers of Defense (All Mandatory)

| Layer | Mechanism | What It Solves |
| :--- | :--- | :--- |
| **Keyboard** | `inputmode="numeric"` | Opens the numeric keypad on mobile devices. |
| **Browser** | `pattern="[0-9]*"` | Declares field semantics and enables native validation. |
| **Client (JS)** | `beforeinput` + `paste` & `drop` sanitization | Prevents actual insertion, including non-keyboard input paths. |
| **Server** | Type and range validation | Covers any client omission or tampering. |

No single layer is enough. `inputmode` is only a keyboard hint; `pattern` does not prevent typing; JS filtering never replaces server-side validation.

### 3.3 Canonical Implementation

```html
<label for="postal-code">Postal code</label>
<input
  id="postal-code"
  type="text"
  inputmode="numeric"
  pattern="[0-9]*"
  maxlength="7"
  autocomplete="postal-code"
  placeholder="e.g., 94107"
/>
```

> **Note on `maxlength`:** valid on this field because a postal code has no thousands separators. On any field formatted with separators, `maxlength` counts dots/commas as characters and truncates the value prematurely: enforce the limit on raw digits instead (§3.6).

```js
const input = document.getElementById('postal-code');

// 1. Blocks non-numeric insertion before it reaches the value.
input.addEventListener('beforeinput', (event) => {
  const isInsertion = event.inputType.startsWith('insert');
  if (isInsertion && event.data && /\D/.test(event.data)) {
    event.preventDefault();
  }
});

// 2. Sanitizes paste: inserts digits only at the caret position.
input.addEventListener('paste', (event) => {
  event.preventDefault();
  const text = (event.clipboardData || window.clipboardData).getData('text');
  const digits = text.replace(/\D/g, '');
  if (digits) {
    input.setRangeText(digits, input.selectionStart, input.selectionEnd, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

// 3. Drag-and-drop follows the exact same sanitization path as paste.
input.addEventListener('drop', (event) => {
  event.preventDefault();
  const text = event.dataTransfer.getData('text');
  const digits = text.replace(/\D/g, '');
  if (digits) {
    input.setRangeText(digits, input.selectionStart, input.selectionEnd, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
});
```

`beforeinput` is the right event because it describes the edit intent before it is applied and covers keyboard input, voice dictation, and input methods. `keydown` and `keypress` are legacy: they miss paste, drag-and-drop, autofill, and CJK IME composition.

### 3.4 Absolute Prohibitions

* **Forbidden: filtering only with `keydown` or `keypress`.** Fails on paste, drag-and-drop, autofill, and voice dictation.
* **Forbidden: `oninput="this.value = this.value.replace(/\D/g,'');"` as the sole defense.** Rewrites the value on every keystroke and jumps the caret to the end; moreover, it does not prevent insertion—it only strips it afterward.
* **Forbidden: using `maxlength` as a digit limit on fields with thousands separators.** It counts characters, including separator characters. Count raw digits instead (§3.6).
* **Forbidden: blocking input without `pattern` and server-side validation.**
* **Forbidden: applying "digits only" to domains that permit letters.** Chilean RUTs include `K`, license plates and alphanumeric codes contain letters. Validate with the domain's actual pattern rather than blindly blocking.

### 3.5 Feedback & Accessibility

* No per-keystroke errors: silent rejection is the correct behavior, not a lack of feedback.
* Validation messages appear on blur or submit, once.
* Set `aria-invalid="true"` on the field and `aria-describedby` pointing to the visible message.
* The message states what is expected without blaming the user: *"This field accepts numbers only."*

### 3.6 Digit Limit on Formatted Fields

```js
// The limit is counted in digits, never characters: separators do not consume quota.
function limitDigits(input, maxDigits) {
  const digits = input.value.replace(/\D/g, '').slice(0, maxDigits);
  input.value = groupDigits(digits); // groupDigits() is defined in §2.4
  input.dataset.raw = digits;
}
```

---

## 4. Rule 3: Non-Destructive Placeholders

### 4.1 An Example Is a Visual Hint, Not a Value

| Mechanism | What It Is | Submitted | Must Be Deleted |
| :--- | :--- | :--- | :--- |
| `<label>` | Permanent field name | No | No |
| `placeholder` | Background example, disappears on input | No | No |
| Pre-filled `value` with `"e.g., ..."` | **Critical defect** | Yes, if the user doesn't clear it | Yes |
| `<p class="field-hint">` | Instruction or expected format | No | No |

**Forbidden: writing examples inside the field's `value`.** A `value="e.g., 2000"` forces the user to delete text before typing, pollutes form submissions, and lets validation accept fake data.

### 4.2 Proper Example Phrasing

A placeholder answers *"what goes in this box?"*, with the real formatting already applied:

```html
<input id="amount" type="text" inputmode="numeric" placeholder="e.g., 20,000" />
<input id="phone" type="tel" placeholder="e.g., +1 415 555 0199" />
<input id="website" type="url" placeholder="e.g., https://example.com" />
<input id="date" type="text" placeholder="e.g., 2026-12-31" />
```

Authoring rules:

* Explicit example prefix (`e.g.,` / `Ej.:`). Without it, background hint text is mistaken for an actual value.
* The example follows the exact same format the field applies while typing.
* Include units when helpful: `e.g., 20,000 USD`, `e.g., 1.5 kg`.
* Never repeat the label inside the placeholder (`Name` + `placeholder="Name"` is pure noise).

### 4.3 Absolute Prohibitions

* Forbidden: `value` containing example text on any editable input.
* Forbidden: placing example text inside a `<textarea>` as its initial content.
* Forbidden: using `placeholder` as the field's sole accessible name (it vanishes on input and is not read as a persistent label by screen readers).
* Forbidden: a placeholder that looks like a valid value and gets submitted accidentally: validate the field with `required` and real range rules.
* Forbidden: insufficient placeholder contrast: example text must also meet WCAG AA (≥ 4.5:1).

```css
/* Style placeholders explicitly; the browser's default gray is not a design token. */
::placeholder {
  color: var(--text-muted);
  opacity: 1; /* Firefox applies its own default opacity */
}
```

---

## 5. Symptom & Solution Matrix

| Observed Symptom | Technical Cause | Canonical Loupe Solution |
| :--- | :--- | :--- |
| Field shows `20000` and the user loses track of zeros | No live formatting | Group digits on the `input` event (§2.4). |
| Caret jumps to the end when editing a middle digit | Rewriting `value` without restoring selection | Restore caret by counting preceding digits (§2.4). |
| Formatting only appears after leaving the field | Formatting on `blur` | Format live on `input`. |
| Server receives `20.000` and fails validation | Formatted value is being submitted | Hidden input carrying raw digits (§2.4). |
| Mouse wheel unintentionally changes the amount | `type="number"` | `type="text"` + `inputmode="numeric"`. |
| Pasting `$ 20.000` leaves junk in the field | Paste is not normalized | Normalize after `paste` (§2.4). |
| The same site shows `20.000` on one device and `20,000` on another | `toLocaleString()` without an explicit locale | Use the project's declared locale (§2.2). |
| User has to delete "Ej: 2000" before typing | Example placed inside `value` | `placeholder` with explicit `e.g.,` / `Ej.:` prefix (§4.2). |
| Form submits example text as real data | Pre-filled example value | `placeholder` + `required` + real validation. |
| Screen reader fails to announce the field | Placeholder used as label | Visible `<label>` + `aria-describedby`. |
| Letters can be typed into a phone or code field | Only `inputmode` is set, no real filter | `beforeinput` + `pattern` + paste sanitization (§3.3). |
| Pasting `abc123` leaves junk or clears the field | Paste is not intercepted | Sanitize `paste` and `drop` (§3.3). |
| Caret jumps to the end while typing | `oninput` with `replace` without restoring caret | Filter in `beforeinput` instead of rewriting value (§3.3). |
| `maxlength` cuts off the value earlier than expected | Counts thousands separators as characters | Limit raw digits, not characters (§3.6). |
| RUT field rejects the letter `K` | "Digits only" applied to an alphanumeric domain | Use the domain's own pattern (§3.4). |

---

## 6. Acceptance Checklist

Before marking any form complete, verify item by item:

- [ ] No currency or quantity field uses `type="number"`.
- [ ] Every numeric field formats live while typing.
- [ ] The caret never jumps when editing in the middle of the value.
- [ ] Pasting a value with separators, currency symbols, or spaces produces the canonical format.
- [ ] The submitted payload contains digits only (plus decimal separator when applicable).
- [ ] The thousands separator comes from the project locale, not a hardcoded literal.
- [ ] No field contains example text inside `value` or inside a `<textarea>`.
- [ ] Every example uses an explicit prefix (`e.g.,` / `Ej.:`) and shows the real expected format.
- [ ] Every field has a visible `<label>`; the placeholder is never the sole label.
- [ ] Placeholders meet WCAG AA contrast and are styled via a system token.
- [ ] Example values can never be submitted as valid data.
- [ ] Every numeric-domain field rejects letters and symbols on type, paste, and drop.
- [ ] Filtering uses `beforeinput` and sanitizes `paste` and `drop`; it does not rely on `keydown` or `keypress`.
- [ ] Every field declares `inputmode` and `pattern` matching its domain.
- [ ] Length limits count digits—not characters—on fields with separators.
- [ ] Alphanumeric fields (RUT, license plates, codes) validate with their own domain pattern instead of blindly blocking letters.
- [ ] The server validates type and range even though the client already filtered input.

---

## 7. Placement in the Operational Workflow

* **Phase 5 (System Design):** Define field tokens, format hints, and the project's numeric locale.
* **Phase 6 (Development):** Implement live formatting and non-destructive placeholders before wiring submission.
* **Phase 9 (Anti-AI Audit):** Verify that no example lives inside a `value`, no numeric field lacks live formatting, and no numeric-domain field accepts text.
