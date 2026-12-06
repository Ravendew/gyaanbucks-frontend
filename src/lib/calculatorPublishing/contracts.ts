import type {
  BusinessCurrencyCode,
  CalculatorDefinition,
  SupportedJurisdiction,
} from '../../data/calculatorRegistry.ts';

export type EditorialLifecycleState =
  | 'not-started'
  | 'draft'
  | 'awaiting-source-verification'
  | 'awaiting-human-review'
  | 'changes-required'
  | 'approved';

export type SourceReviewStatus =
  | 'not-started'
  | 'researching'
  | 'awaiting-verification'
  | 'verified-current'
  | 'historical'
  | 'superseded'
  | 'missing-official-data'
  | 'changes-required';

export type SeoMetadataContract = {
  title: string;
  description: string;
  canonicalRoute: string;
  openGraphTitle: string;
  openGraphDescription: string;
  socialImagePath?: string;
  robots: { index: boolean; follow: boolean };
};

export type SearchIntentContract = {
  calculatorId: string;
  primaryUserProblem: string;
  primarySearchIntent: string;
  phraseVariations: readonly string[];
  expectedFunctionality: readonly string[];
  relatedCalculatorIntents: readonly string[];
  potentialOverlap: readonly string[];
  proposedCanonicalRoute: string;
  keywordResearch: {
    status: 'unavailable' | 'verified-file-available';
    note: string;
  };
};

export type OfficialSourceRecord = {
  id: string;
  platformOrAuthority: string;
  title: string;
  url: string;
  market: SupportedJurisdiction;
  currency: BusinessCurrencyCode | null;
  transactionOrSellerType: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  verifiedOn: string | null;
  ruleVersion: string | null;
  notes: readonly string[];
  knownExclusions: readonly string[];
  reviewStatus: SourceReviewStatus;
  recommendedNextReview: string | null;
  supersedesSourceId: string | null;
};

export type WorkedExampleContract = {
  id: string;
  scenario: string;
  inputs: readonly { label: string; value: string; unit?: string }[];
  assumptions: readonly string[];
  calculationSteps: readonly string[];
  expectedOutput: string;
  currencyOrUnit: string;
  roundingPolicy: string;
  illustrativeRateDisclosure?: string;
  independentlyVerified: boolean;
};

export type FaqContract = { id: string; question: string; answer: string };

export type EducationalContentContract = {
  purpose: string;
  intendedAudience: string;
  inputInstructions: readonly string[];
  formula: string;
  methodology: string;
  workedExamples: readonly WorkedExampleContract[];
  resultInterpretation: readonly string[];
  practicalUseCases: readonly string[];
  comparisonTables?: readonly {
    id: string;
    caption: string;
    columns: readonly string[];
    rows: readonly (readonly string[])[];
  }[];
  commonMistakes: readonly string[];
  assumptions: readonly string[];
  limitations: readonly string[];
  warnings: readonly string[];
  faqs: readonly FaqContract[];
  officialSourceIds: readonly string[];
  relatedCalculatorIds: readonly string[];
  lastUpdated: string | null;
  lastVerified: string | null;
};

export type EditorialReviewRecord = {
  state: EditorialLifecycleState;
  humanAccepted: boolean;
  acceptedAt: string | null;
  reviewerReference: string | null;
  notes: readonly string[];
};

export type OwnerPublicationApproval = {
  state: 'not-requested' | 'requested' | 'approved' | 'declined';
  acceptedAt: string | null;
  approvalReference: string | null;
};

export type CalculatorPublicationCandidate = {
  calculator: CalculatorDefinition;
  seo: SeoMetadataContract;
  educationalContent: EducationalContentContract;
  sources: readonly OfficialSourceRecord[];
  publicRelatedCalculatorIds: readonly string[];
  browserValidation: 'not-started' | 'failed' | 'passed';
  accessibilityValidation: 'not-started' | 'failed' | 'passed';
  structuredDataValidation: 'not-started' | 'failed' | 'passed';
  editorialReview: EditorialReviewRecord;
  ownerApproval: OwnerPublicationApproval;
};

export type PublicationGateResult = {
  eligible: boolean;
  issues: readonly { code: string; message: string }[];
};
