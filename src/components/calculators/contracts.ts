export const calculatorUiCapabilities = {
  fieldKinds: ['text', 'number', 'decimal', 'currency', 'percentage', 'integer', 'select', 'radio', 'checkbox'],
  currencies: ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR'],
  jurisdictions: ['GLOBAL', 'US', 'GB', 'CA', 'AU', 'EU', 'IN'],
  resultStates: ['idle', 'ready', 'warning', 'error'],
  resultActions: ['copy', 'share-page', 'csv'],
  optionalPageSections: [
    'breakdown',
    'comparison',
    'table-of-contents',
    'related-calculators',
    'educational-content',
    'advertising',
  ],
} as const;
