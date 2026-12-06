# Phase 4.2 calculation foundation

This foundation is pure TypeScript under `src/lib/calculators/`. It does not import React, browser APIs, routing or analytics.

## Precision policy

- Money is stored as signed `bigint` minor units plus an explicit currency and scale.
- USD, GBP, EUR, CAD, AUD and INR currently use the scale already declared in `businessStandards.ts`.
- Plain decimal strings are parsed exactly. Thousands separators and scientific notation are rejected at the financial-input boundary.
- Unsupported currency precision is rejected rather than rounded silently.
- The default fee-component and final-money rounding mode is `half-away-from-zero`.
- `half-even`, `toward-zero` and `away-from-zero` are also available when a verified calculator rule explicitly requires one.
- Fee rules may select component-level rounding. The engine sums already rounded minor-unit components exactly.
- Display formatting happens only after calculation. Values within JavaScript's safe integer range reuse the existing locale-aware formatter; larger exact values fall back to `CURRENCY decimal-string` without precision loss.
- Platform-specific rounding must be declared by that verified rule. This foundation does not assume every platform uses the default.

## Percentages and ratios

- `Percentage` represents user-facing percent input such as `2.9`.
- `DecimalRate` represents `0.029`.
- `BasisPoints` represents integer basis points.
- `Ratio` and ROAS multiples are distinct from percentages.
- Conversions are explicit; callers do not divide or multiply by 100 implicitly.

## Future calculator consumption

1. Validate raw strings with `validateNumericInput` while preserving empty and intermediate UI states.
2. Parse accepted currency values with `parseMoney` and percent values with `percentage`.
3. Select an exact verified rule by platform, market, currency, transaction type, account tier and effective date.
4. Call a pure domain function such as `calculateFees`, `calculateGrossForDesiredNet` or a metric function.
5. Handle every `CalculationResult` branch: success, invalid input, unsupported calculation, missing verified rules or undefined result.
6. Map raw `Money` and `FixedDecimal` values to Phase 4.1 result components at the UI boundary.
7. Keep assumptions, methodology IDs, rule metadata and warnings visible to the user.

## Deliberate limits

- The production verified platform-fee collection remains empty.
- The production statutory-tax rule collection remains empty.
- Reverse calculations support only sufficiently defined uncapped percentage-plus-fixed models.
- Tiered, conditional, capped and tax-on-fee models return an unsupported reverse result until a bounded, verified solver is supplied.
- Currency conversion, live rates, platform benchmarks and tax schedules are outside Phase 4.2.
