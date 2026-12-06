import sanitizeHtml from 'sanitize-html';

const SAFE_PROTOCOLS = ['http', 'https', 'mailto'];

export function isSafePublicUrl(value: string) {
  const trimmed = value.trim();
  if (/[\\\u0000-\u001f\u007f]/.test(trimmed)) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    return SAFE_PROTOCOLS.includes(new URL(trimmed).protocol.replace(':', ''));
  } catch {
    return false;
  }
}

export function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120).replace(/-+$/, '');
}

export function sanitizeArticleHtml(value: string, allowedCalculatorRoutes?: ReadonlySet<string>) {
  return sanitizeHtml(value, {
    allowedTags: [
      'p', 'br', 'strong', 'em', 'u', 's', 'sup', 'sub', 'h2', 'h3', 'h4',
      'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'hr', 'a', 'img', 'figure',
      'figcaption', 'mark', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      p: ['style'], h2: ['style'], h3: ['style'], h4: ['style'],
      mark: ['style', 'data-color'],
      ul: ['data-type'], li: ['data-type','data-checked'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      th: ['scope', 'colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
      div: ['class'],
      span: ['class','style'],
    },
    allowedStyles: {
      '*': { 'text-align': [/^(left|center|right|justify)$/], color: [/^#[0-9a-fA-F]{3,8}$/], 'background-color': [/^#[0-9a-fA-F]{3,8}$/], 'font-size': [/^(?:1[2-9]|2[0-9]|3[0-2])px$/] },
    },
    allowedClasses: {
      div: ['callout', 'callout-info', 'callout-warning', 'calculator-cta'],
      span: ['text-*'],
    },
    allowedSchemes: SAFE_PROTOCOLS,
    allowProtocolRelative: false,
    transformTags: {
      a: (_tagName, attribs) => {
        const href = attribs.href ?? '';
        if (!isSafePublicUrl(href)) return { tagName: 'span', attribs: {} };
        if (allowedCalculatorRoutes) {
          try {
            const parsed = new URL(href, 'https://gyaanbucks.com');
            if (parsed.origin === 'https://gyaanbucks.com' && parsed.pathname.startsWith('/tools/business/') && !allowedCalculatorRoutes.has(parsed.pathname.replace(/\/$/, ''))) return {tagName:'span',attribs:{}};
          } catch { return {tagName:'span',attribs:{}}; }
        }
        const external = /^https?:\/\//i.test(href);
        return {
          tagName: 'a',
          attribs: {
            href,
            ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
          },
        };
      },
    },
    exclusiveFilter(frame) {
      return frame.tag === 'img' && (!isSafePublicUrl(frame.attribs.src ?? '') || !/^(https?:\/\/|\/[^/])/i.test(frame.attribs.src ?? ''));
    },
  });
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const allowed = process.env.CMS_ALLOWED_ORIGIN;
  if (origin && allowed && origin !== allowed) throw new Error('Origin rejected');
}

