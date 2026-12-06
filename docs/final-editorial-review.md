# GyaanBucks — final editorial review

Review the 19 actual calculator contracts below, compare with the rendered QA pages and applicable official sources. This document is not a human approval or a new live fee verification.

Browser evidence: release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b
Quality evidence: release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8

Automated coverage: all five profiles navigation/layout/schema/calculation/invalid-input/runtime; three accessibility profiles per business tool. Manual contrast, real-device performance and Google rich-result eligibility are not certified by these tests.

## stripe-fee
QA page: http://localhost:3200/tools/business/stripe-fee
SEO: Stripe Fee Calculator – Processing Fees & Net Earnings | GyaanBucks
Calculate Stripe card processing fees, estimate net proceeds, and work out a required charge using verified supported-country or custom rates.

Purpose: Estimate standard online card processing fees and net proceeds for supported Stripe account countries, or calculate from user-supplied custom pricing.
Audience: Freelancers, online sellers, agencies, and small businesses comparing a charge with the amount received after processing fees.
Formula: Forward: fee = rounded(combined rate × gross + fixed fee), then net = gross − fee. Reverse: find the smallest minor-unit gross whose forward net reaches the target.
Methodology: All money uses BigInt minor units. The engine combines applicable simple percentage components before rounding to the nearest currency minor unit, applies the fixed fee, and verifies reverse results with a bounded forward calculation.

Inputs:
- Choose the Stripe account country, not the customer currency.
- Choose a valid card classification and applicable surcharges.
- Enter a gross amount for forward mode or a desired net amount for reverse mode.

Examples:
- US domestic $100 card payment
  - Gross: 100.00 USD
  - Assumption: 2.9% + $0.30 standard public rate
  - $100 × 2.9% = $2.90
  - $2.90 + $0.30 = $3.20
  - $100 − $3.20 = $96.80
  - Expected: $96.80 net proceeds
- US domestic desired net $100
  - Desired net: 100.00 USD
  - Assumption: 2.9% + $0.30 standard public rate
  - Solve initial gross estimate
  - Verify using forward fees
  - Check one cent lower does not satisfy target
  - Expected: $103.30 required gross
- 100 identical US domestic $100 payments
  - Payments: 100 undefined
  - Each: 100.00 USD
  - Assumption: Each transaction is rounded independently
  - $3.20 fee per payment × 100
  - $96.80 net per payment × 100
  - Expected: $320.00 fees and $9,680.00 net

Interpretation:
- Net proceeds are the amount after modeled processing fees, not business profit.
- Effective fee percentage includes the fixed fee and therefore changes with transaction size.

Common mistakes:
- Choosing a country from the charge currency rather than the Stripe account country.
- Treating a conversion surcharge as an exchange-rate conversion.
- Calling net proceeds profit without including other business costs.

Assumptions and limitations:
- Rates remain unchanged during projections.
- Monthly transactions are identical.
- Custom rates are supplied and verified by the user.
- Connect, Billing, Invoicing, Terminal, instant payouts, disputes, refunds, alternative payment methods, and negotiated enterprise pricing are outside scope.
- This independent estimator is not affiliated with or endorsed by Stripe.
- Verify current account-specific pricing in the Stripe Dashboard before making financial decisions.

FAQs:
- How are Stripe processing fees calculated? — The supported standard model applies the verified percentage rate to the gross charge, rounds to the currency minor unit, adds any fixed fee, and subtracts the total from the gross amount.
- Are Stripe fees the same in every country? — No. This calculator uses separate verified rules for the United States, United Kingdom, Canada, Australia, and India.
- Does this include every Stripe product fee? — No. It focuses on standard online card processing and excludes Connect, Billing, Terminal, disputes, payouts, and other listed products.

Source links (dates are existing source records, not fresh verification):
- Stripe United States pricing: https://stripe.com/pricing (recorded verification: 2026-12-05)
- Stripe United Kingdom pricing: https://stripe.com/gb/pricing (recorded verification: 2026-12-05)
- Stripe Canada pricing: https://stripe.com/en-ca/pricing (recorded verification: 2026-12-05)
- Stripe Australia pricing: https://stripe.com/au/pricing (recorded verification: 2026-12-05)
- Australia card pricing changes: https://support.stripe.com/questions/updates-to-card-pricing-in-australia-from-october-2026 (recorded verification: 2026-12-05)
- Additional pricing for Indian cross-border sellers: https://support.stripe.com/questions/additional-pricing-information-for-indian-cross-border-sellers (recorded verification: 2026-12-05)
- Stripe India pricing: https://stripe.com/in/pricing (recorded verification: 2026-12-05)
- Rounding rules for Stripe fees: https://support.stripe.com/questions/rounding-rules-for-stripe-fees (recorded verification: 2026-12-05)
- Supported currencies: https://docs.stripe.com/currencies (recorded verification: 2026-12-05)
- Taxes on Stripe fees for India-based businesses: https://support.stripe.com/questions/taxes-on-stripe-fees-for-india-based-businesses (recorded verification: 2026-12-05)
- Taxes on Stripe fees for businesses based in Canada: https://support.stripe.com/questions/taxes-on-stripe-fees-for-businesses-based-in-canada (recorded verification: 2026-12-05)
- Global taxation of Stripe fees: https://support.stripe.com/questions/global-taxation-of-stripe-fees (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## paypal-goods-services-fee
QA page: http://localhost:3200/tools/business/paypal-goods-services-fee
SEO: PayPal Goods & Services Fee Calculator | GyaanBucks
Estimate PayPal seller fees, net receipts and required gross payments for supported markets, including US Goods & Services and custom pricing.

Purpose: Estimate commercial receipt fees and reverse gross amounts using supported public PayPal merchant schedules or custom rates.
Audience: Freelancers, merchants and online sellers estimating receipts before other charges.
Formula: Fee = rounded(gross × percentage / 100) + fixed fee; net = gross − fee.
Methodology: BigInt minor-unit arithmetic with a nearest-minor-unit half-up estimate for non-negative fees. Reverse results are checked by forward calculation.

Inputs:
- Choose the recipient account market.
- Select the actual payment type and sender region.
- Enter a gross or target net amount in the displayed receipt currency.
- Choose optional identical monthly transactions.

Examples:
- US direct domestic Goods & Services receipt
  - Gross: 100.00 USD
  - Assumption: 2.99% with no fixed fee
  - 100 × 0.0299 = 2.99
  - 100 − 2.99 = 97.01
  - Expected: USD 97.01 net
- US domestic Checkout receipt
  - Gross: 100.00 USD
  - Assumption: 3.49% plus USD 0.49
  - 3.49 + 0.49 = 3.98
  - 100 − 3.98 = 96.02
  - Expected: USD 96.02 net
- UK standard receipt from EEA sender
  - Gross: 100.00 GBP
  - Assumption: 2.9% + 1.29% plus GBP 0.30; no separate service agreement
  - 4.19 + 0.30 = 4.49
  - 100 − 4.49 = 95.51
  - Expected: GBP 95.51 net

Interpretation:
- Net is receipt after modeled fees, before tax, conversion and withdrawals.
- Effective percentage includes any fixed fee.

Common mistakes:
- Using the sender market instead of recipient market.
- Applying Checkout fixed fees to US direct Goods & Services.
- Confusing received currency with bank settlement currency.

Assumptions and limitations:
- Identical transactions and unchanged pricing during projections.
- Nearest-minor-unit rounding is an estimator convention.
- Receiving commercial payments only; personal transfers, QR, donations, invoices, micropayments, alternative payment methods, Pay Later and negotiated plans excluded.
- Excludes taxes on fees, exchange-rate spreads, conversion, bank withdrawals, refunds, holds and disputes. Net means receipt after modeled transaction fees only.
- UK EEA additional service fees under separate agreements and optional tiered pricing are excluded. India supports international USD receipts only, before applicable taxes and INR settlement.
- Independent calculator; not affiliated with PayPal.
- Check your account agreement and actual fee statement.

FAQs:
- What is the US Goods & Services fee? — The public direct Send/Receive Goods and Services rate is 2.99% for domestic transactions. Checkout is a different product with a different rate and fixed fee.
- Do international receipts cost more? — Generally yes under the supported public schedules. The sender region determines the applicable addition; India supports international payments only.
- How much should I charge to receive a target amount? — Select Required charge, enter the target receipt, and calculate. The engine checks the smallest sufficient gross under its documented rounding convention.
- Does the result include exchange conversion or tax? — No. The estimate excludes currency conversion, taxes on fees, withdrawal costs and other exceptional charges. India receipts are estimated in USD before INR settlement.
- Can I use a different rate from my PayPal agreement? — Yes. Custom pricing uses your entered percentage and fixed fee instead of the public preset. It is not a verified PayPal rate.
- Are monthly and annual fees guaranteed? — No. They multiply the rounded result for one identical receipt and assume rates do not change.

Source links (dates are existing source records, not fresh verification):
- PayPal United States merchant fees: https://www.paypal.com/us/business/paypal-business-fees (recorded verification: 2026-12-05)
- PayPal United Kingdom merchant fees: https://www.paypal.com/uk/business/paypal-business-fees (recorded verification: 2026-12-05)
- PayPal Canada merchant fees: https://www.paypal.com/ca/business/paypal-business-fees (recorded verification: 2026-12-05)
- PayPal Australia merchant fees: https://www.paypal.com/au/business/paypal-business-fees (recorded verification: 2026-12-05)
- PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## ebay-seller-fee-profit
QA page: http://localhost:3200/tools/business/ebay-seller-fee-profit
SEO: eBay Seller Fee & Profit Calculator | GyaanBucks
Estimate US eBay selling fees, tiered final value fees, advertising, profit margin and break-even selling price for supported categories.

Purpose: Estimate selling fees and profit after supplied costs for eligible US eBay orders.
Audience: US marketplace sellers comparing listing prices and Store fee schedules.
Formula: Fee base = price + buyer shipping + buyer tax. Final value fee = rounded progressive percentage + order fee. Profit = price + buyer shipping − modeled fees − entered costs.
Methodology: Exact USD minor-unit arithmetic; separate nearest-cent rounding for tiered percentage total, advertising and international fee; bounded break-even search holds buyer tax and shipping fixed.

Inputs:
- Select the seller subscription group and eligible category.
- Enter item price, buyer-paid shipping and buyer sales tax.
- Enter acquisition, fulfillment and allocated other costs.
- Enter a general campaign percentage only if the sale is subject to that fee.

Examples:
- Standard category, $100 item, $50 acquisition and $5 shipping expense
  - Price: 100 USD
  - Costs: 55 USD
  - Assumption: No buyer shipping, tax or advertising.
  - 100 × 13.6% = 13.60
  - 13.60 + 0.40 = 14.00
  - 100 − 14 − 55 = 31.00
  - Expected: USD 31.00 profit
- Basic Store eligible standard category, $3,000 sale
  - Price: 3000 USD
  - Assumption: No other fee components.
  - 2500 × 12.7% = 317.50
  - 500 × 2.35% = 11.75
  - 317.50 + 11.75 + 0.40 = 329.65
  - Expected: USD 329.65 fee

Interpretation:
- Profit subtracts entered costs, not necessarily all business costs.
- Buyer tax is included in fee base but excluded from seller revenue.

Common mistakes:
- Applying the upper marginal rate to the entire sale.
- Including buyer tax in revenue.
- Ignoring shipping expenses or subscription allocation.

Assumptions and limitations:
- One item per order, ordinary shipping, unchanged rates.
- Break-even holds entered buyer tax and shipping constant; recalculate if these change.
- Nearest-cent rounding is an estimator convention.
- US registered sellers on ebay.com, USD, one item per order, standard seller performance only.
- Special category exceptions, vehicles, multi-item orders, fee discounts and performance surcharges are excluded.
- Shipping exceptions, currency conversion, tax on seller fees, refunds, disputes and priority advertising are excluded.
- Buyer sales tax is entered by the user and assumed remitted by the marketplace; the tax itself is not seller revenue.
- Independent calculator, not affiliated with eBay. Check your actual invoice and category classification.

FAQs:
- Does eBay charge fees on shipping and sales tax? — For ordinary supported orders, the applicable sale amount includes buyer shipping and sales tax. Certain shipping arrangements have exceptions.
- How do tiered final value fees work? — The lower bracket rate applies up to the threshold. Only the excess is charged at the upper bracket rate.
- Does the calculator include monthly Store subscription fees? — Not automatically. Enter the allocated subscription expense per order under other costs. The selected subscription group determines eligible final value fee rates.
- How are promoted listings included? — Enter the general campaign percentage only for a sale subject to that fee. Priority cost-per-click advertising is excluded; enter known allocated costs separately.
- What does break-even selling price mean? — It is the smallest positive item price with non-negative modeled profit, holding buyer tax, shipping and all other entered assumptions fixed.
- Does it support international eBay marketplaces? — Only US registered sellers using USD on ebay.com are supported. The optional international fee is for applicable US seller transactions, not foreign seller pricing.

Source links (dates are existing source records, not fresh verification):
- US selling fees: https://www.ebay.com/help/selling/fees/fees-sellers?id=4822 (recorded verification: 2026-12-05)
- US Store selling fees: https://www.ebay.com/help/store-selling-fees/selling/store-selling-fees?id=4809 (recorded verification: 2026-12-05)
- General campaign strategy: https://www.ebay.com/help/selling/promoted-listings/promoted-listings?id=4164 (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## etsy-fee-profit
QA page: http://localhost:3200/tools/business/etsy-fee-profit
SEO: Etsy Fee & Profit Calculator | GyaanBucks
Estimate Etsy listing, transaction, payment processing, regulatory and Offsite Ads fees, profit and break-even price for supported markets.

Purpose: Estimate Etsy order fees and profit after entered costs for supported Etsy Payments markets.
Audience: Online sellers pricing products and allocating listing and order costs.
Formula: Revenue = unit price × quantity + shipping + gift wrap. Profit = revenue − modeled fees − entered costs.
Methodology: Separate fee bases; exact minor-unit arithmetic and nearest-cent estimator rounding. Break-even holds quantity and all non-price inputs fixed.

Inputs:
- Select seller bank account market and order classification.
- Enter unit price, quantity and separate order shipping, gift wrap and buyer tax.
- Enter chargeable listing events and actual costs.
- For non-USD markets enter local currency per USD; select applicable advertising and conversion charges.

Examples:
- US $100 order, one listing event and $55 entered costs
  - Price: 100 USD
  - Costs: 55 USD
  - Assumption: No buyer tax, advertising or conversion.
  - Transaction fee 6.50; processing fee 3.25; listing 0.20
  - Total modeled fees 9.95
  - 100 − 9.95 − 55 = 35.05
  - Expected: USD 35.05 profit

Interpretation:
- Profit subtracts only modeled fees and entered costs.
- Buyer tax is excluded from seller revenue but included in payment processing base.

Common mistakes:
- Counting buyer tax as revenue.
- Counting listing renewal events twice.
- Treating an exchange assumption as a live quote.

Assumptions and limitations:
- Identical orders for projections.
- Buyer tax and other non-price inputs stay fixed for break-even.
- Non-USD listing and advertising caps use entered exchange assumptions.
- Standard online Etsy Payments orders only; no Pattern, Square, refunds, credits or negotiated arrangements.
- Amounts are expressed in one calculation currency; India is an INR equivalent estimate, not a Payoneer deposit prediction.
- Buyer tax entered separately is assumed collected and remitted by Etsy. Seller-remitted taxes embedded in prices must be allocated separately as costs.
- VAT/GST on fees, withholding, deposit and Payoneer costs are not automatically determined; enter known amounts under other costs.
- Currency conversion fee is estimated on seller sale revenue expressed in calculation currency; actual exchange rates and conversion bases may differ.
- Independent estimate; not affiliated with Etsy. Check actual invoices and applicable taxes.

FAQs:
- What fees does the calculator include? — Listing, transaction, payment processing, regulatory, applicable Offsite Ads and estimated currency conversion fees. Enter other known charges separately.
- Why enter listing events instead of quantity alone? — Listing and renewal charges can occur at different times. Enter the chargeable events allocated to this order, without counting the same event twice.
- How is the Offsite Ads cap applied? — For an attributed order, select the applicable 12% or 15% rate. The fee is capped at USD 100, converted using your entered rate for other currencies.
- Is buyer tax included in profit? — No. Separately entered tax collected by Etsy is included in the payment processing fee base but excluded from seller revenue.
- Does this predict Indian bank deposits? — No. India is an INR equivalent estimate for international orders; Payoneer conversion, withholding and actual settlement are excluded.
- What is break-even unit price? — The smallest supported positive unit price with non-negative modeled profit at fixed quantity, shipping, gift wrap, buyer tax and other costs.

Source links (dates are existing source records, not fresh verification):
- Fees and Payments Policy: https://www.etsy.com/legal/fees/ (recorded verification: 2026-12-05)
- Payment processing fees by market: https://help.etsy.com/hc/en-gb/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy (recorded verification: 2026-12-05)
- Regulatory operating fees: https://help.etsy.com/hc/en-us/articles/1500011073202-What-is-a-Regulatory-Operating-Fee (recorded verification: 2026-12-05)
- Offsite Ads: https://help.etsy.com/hc/en-us/articles/360000338367-How-Etsy-s-Offsite-Ads-Work (recorded verification: 2026-12-05)
- Listing multiple quantities: https://help.etsy.com/hc/en-us/articles/360000344908-Fees-and-Listing-Multiple-Quantities (recorded verification: 2026-12-05)
- Accepting payments in India: https://help.etsy.com/hc/en-us/articles/6742925359255-How-to-Accept-Payments-as-a-Seller-in-India (recorded verification: 2026-12-05)
- Currency conversion fees: https://help.etsy.com/hc/en-us/articles/360000344668-Currency-Conversion-Fees (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## shopify-profit-margin
QA page: http://localhost:3200/tools/business/shopify-profit-margin
SEO: Shopify Profit Margin Calculator | GyaanBucks
Estimate Shopify payment fees, order contribution, monthly profit and break-even sales with US plan rates or custom pricing.

Purpose: Estimate contribution per order and monthly store profit after entered variable and fixed expenses.
Audience: Online store owners comparing payment methods, pricing and order volume.
Formula: Contribution = seller revenue − payment fees − variable costs. Monthly profit = contribution × monthly orders − monthly fixed costs.
Methodology: Exact minor-unit arithmetic with estimated component rounding; no automatic taxes or exchange conversion.

Inputs:
- Choose US automatic pricing or custom rates.
- Enter merchandise price, discount, shipping revenue and separately collected tax.
- Enter variable costs per order and actual monthly fixed expenses.
- Enter identical monthly orders.

Examples:
- US Basic standard card, $100 order and $55 variable costs
  - Order price: 100 USD
  - Variable costs: 55 USD
  - Monthly subscription: 39 USD
  - Orders: 100 undefined
  - Assumption: No tax, shipping revenue, discounts or additional overhead.
  - Payment fee = 100 × 2.9% + 0.30 = 3.20
  - Contribution = 100 − 3.20 − 55 = 41.80
  - Monthly profit = 100 × 41.80 − 39 = 4141.00
  - Expected: USD 4141.00 monthly profit

Interpretation:
- Contribution excludes monthly fixed costs.
- Monthly profit subtracts entered fixed costs once, even with zero orders.

Common mistakes:
- Counting buyer tax as revenue.
- Ignoring fixed monthly charges.
- Confusing markup and margin.

Assumptions and limitations:
- Identical orders and unchanged rates for projections.
- Break-even order price holds discount, tax, shipping and variable costs constant.
- Automatic presets cover US online orders in USD only. Other markets require user-entered custom rates and costs.
- Shopify Payments presets assume it is the sole card payment provider; mixed-provider premiums, alternative payment methods, POS, Plus, conversion, refunds, disputes and negotiated rates are not automatically modeled.
- Third-party presets assume the entered payment is subject to the plan transaction fee; exemptions and eligibility must be confirmed from your account.
- Buyer tax is excluded from revenue and included in the modeled fee base. No statutory tax calculation or FX conversion.
- Enter actual monthly subscription, apps, overhead and other charges; promotional pricing, credits and Shopify Tax are not automatically applied.
- Independent estimate; not affiliated with Shopify. Verify your actual invoice.

FAQs:
- Which Shopify fees are modeled? — US standard and premium online card processing, the applicable international surcharge, or third-party gateway fees and additional Shopify transaction fees. Other markets use entered custom rates.
- Does changing a Shopify plan update the subscription expense? — No. Enter your actual monthly equivalent subscription expense, including relevant charges. Promotional or negotiated prices vary.
- What is the difference between contribution margin and monthly profit margin? — Contribution margin excludes fixed monthly expenses. Monthly profit margin deducts them and divides the remaining profit by monthly seller revenue.
- Is buyer sales tax treated as revenue? — No. Separately collected buyer tax is excluded from seller revenue but included in the modeled fee base.
- How many orders do I need to break even? — Divide monthly fixed costs by positive order contribution and round up. A non-positive contribution cannot cover positive fixed costs.
- Can I use the calculator outside the United States? — Yes, use custom rates and your chosen currency. Enter all amounts in that currency; there is no foreign-exchange conversion.

Source links (dates are existing source records, not fresh verification):
- US plan pricing: https://www.shopify.com/pricing (recorded verification: 2026-12-05)
- Third-party transaction fees: https://help.shopify.com/en/manual/your-account/manage-billing/billing-charges/types-of-charges/third-party-charges/third-party-transaction-fees (recorded verification: 2026-12-05)
- Shopify Payments fees: https://help.shopify.com/en/manual/payments/shopify-payments/onboarding/cost-of-shopify-payments (recorded verification: 2026-12-05)
- Plan billing overview: https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/pricing-overview/ (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## depop-fee
QA page: http://localhost:3200/tools/business/depop-fee
SEO: Depop Fee Calculator – Seller Fees & Profit | GyaanBucks
Estimate Depop payment processing, selling and boosting fees, net proceeds and break-even prices for supported markets.

Purpose: Estimate seller fees, proceeds and profit for a current single-item Depop sale.
Audience: Resellers estimating listing prices and profit after shipping and sourcing costs.
Formula: Processing = (item + buyer shipping + buyer tax) × processing rate + fixed charge. Profit = seller revenue − modeled fees − seller costs.
Methodology: Exact minor-unit arithmetic with separate component rounding. Buyer tax and label pass-through are not seller revenue.

Inputs:
- Select seller account market and matching currency.
- Enter item price, buyer shipping, separately collected tax and actual seller expenses.
- Select whether a boosting charge applies to the sale.
- For other eligible markets enter actual PayPal fees.

Examples:
- US standard $100 unboosted sale
  - Item price: 100 USD
  - Product cost: 50 USD
  - Seller shipping expense: 5 USD
  - Assumption: No buyer shipping or buyer tax; no boosting.
  - Processing = 100 × 3.3% + 0.45 = 3.75
  - Selling and boosting fees = 0
  - Profit = 100 − 3.75 − 50 − 5 = 41.25
  - Expected: USD 41.25 profit

Interpretation:
- Net proceeds exclude entered business costs.
- Profit includes entered expenses but not personal income tax.

Common mistakes:
- Counting buyer tax or pass-through label postage as revenue.
- Treating every boosted listing as an attributed sale.
- Using US payment rates in other markets.

Assumptions and limitations:
- Identical orders and unchanged rates for projections.
- Break-even holds shipping, buyer tax and costs fixed.
- Standard current single-item sales only; US/UK boosted presets cover new listings from 23 March 2026. Legacy listings, refunds, bundles, promotional waivers and account-specific adjustments are excluded.
- Buyer marketplace charges are not seller fees; no automatic buyer marketplace fee or statutory tax calculation.
- For Depop labels, buyer shipping is modeled as a pass-through, not seller revenue; enter any actual seller-funded label cost separately. Confirm receipt treatment.
- Other-market estimate is limited to sellers outside US, UK and Australia selling in CAD, EUR or INR; enter actual PayPal charges. No FX conversion or guarantee of seller eligibility.
- Component rounding to nearest minor unit is an estimate; actual receipts may differ.
- Independent estimate; not affiliated with Depop. Verify actual receipt and eligibility.

FAQs:
- Does Depop charge seller fees in the US, UK or Australia? — Current standard seller pricing has no selling commission in these three markets; payment processing and applicable boosting fees still apply.
- When does the boosting fee apply? — Select boosting only if the sale is subject to an attributed boosting charge. New US and UK listings from 23 March 2026 use 12%; Australia uses 8%. Promotions and legacy listings may differ.
- Does the shipping method affect fees? — Processing includes buyer shipping. The boosting fee excludes Depop-label shipping and buyer tax. Seller-arranged shipping can be included in the boosting fee base.
- Can I calculate other-country seller fees? — For eligible other-market sales in CAD, EUR or INR, the model uses the 10% selling fee and entered PayPal rates. It does not establish whether you can open an account in a particular country.
- Is the buyer marketplace fee a seller expense? — No. The buyer marketplace charge is separate; this calculator does not add it to seller revenue or subtract it as a seller fee.
- What does break-even item price mean? — It is the minimum supported positive item price covering entered seller costs and modeled fees, holding shipping and tax amounts fixed.

Source links (dates are existing source records, not fresh verification):
- Seller fees and charges: https://depophelp.zendesk.com/hc/en-gb/articles/360001791127-Seller-fees-and-charges (recorded verification: 2026-12-05)
- Boosted Listings Policy: https://depophelp.zendesk.com/hc/en-gb/articles/9253129255569-Boosted-Listings-Policy (recorded verification: 2026-12-05)
- State sales tax in the US: https://depophelp.zendesk.com/hc/en-gb/articles/360012516318-State-Sales-Tax-in-the-US (recorded verification: 2026-12-05)
- How pricing works in Australia: https://depophelp.zendesk.com/hc/en-gb/articles/50990472732561-How-pricing-works-on-Depop-Australia (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## amazon-fba-fee-profit
QA page: http://localhost:3200/tools/business/amazon-fba-fee-profit
SEO: Amazon FBA Fee & Profit Calculator – Seller Fees & Profit | GyaanBucks
Compare US Amazon FBA and FBM fees, seller costs, monthly profit and break-even prices.

Purpose: Compare Amazon FBA and merchant fulfillment economics for a single US product.
Audience: Amazon sellers planning product prices, advertising and inventory budgets.
Formula: Referral fee = category percentage or progressive tier calculation, subject to the minimum. Monthly profit = contribution per unit × units − monthly fixed costs.
Methodology: Exact minor-unit arithmetic; referral and advertising rounded separately. No automatic fulfillment quote or size-tier classification.

Inputs:
- Select the actual Amazon fee category and selling plan.
- Enter price, shipping and gift wrapping revenue; exclude buyer tax.
- Enter landed product cost, actual fulfillment quote, inbound placement, advertising allowance and other costs.
- Choose monthly storage amount or estimate from packaged dimensions, average inventory and entered rate.
- Enter monthly units and compare FBA with merchant fulfillment.

Examples:
- US Home and Kitchen FBA example
  - Price: 30 USD
  - Monthly units: 100 items
  - Assumption: Professional plan; fulfillment $5; product $10; inbound $1; placement $0.50; returns allowance $0.50; ads 10%; monthly storage $20.
  - Referral = 30 × 15% = 4.50
  - Contribution = 30 − 4.50 − 5 − 10 − 1 − 0.50 − 0.50 − 3 = 5.50
  - Monthly profit = 550 − 39.99 − 20 = 490.01
  - Expected: USD 490.01 monthly profit

Interpretation:
- Contribution excludes monthly fixed expenses.
- Monthly profit includes entered fixed costs; ROI is monthly profit divided by monthly product acquisition cost.

Common mistakes:
- Using a flat referral rate for progressive categories.
- Ignoring storage charges in months with no sales.
- Adding a surcharge twice to an inclusive fulfillment quote.

Assumptions and limitations:
- Identical units, unchanged charges and fixed input costs.
- One product scenario; entire Professional subscription allocated to this scenario.
- US marketplace USD only; supported fee categories only. Confirm actual fee category in Seller Central.
- Fulfillment, storage, inbound placement, returns allowance and other charges are user estimates, not automatic Amazon quotes. Include applicable peak fees and fuel surcharge in entered fulfillment cost.
- No automatic ASIN lookup, tax, dimensional-weight fee classification, incentives, refund fee credits or currency conversion.
- Break-even holds entered fees, shipping, gift wrapping, volume and costs fixed; actual fulfillment cost may change with price.
- Nearest cent rounding is a modeling convention.
- Independent estimate, not affiliated with Amazon; verify actual Seller Central quotes.

FAQs:
- What is the difference between Individual and Professional plans? — The US Individual plan charges $0.99 per item; Professional costs $39.99 monthly. Both can incur referral and other applicable fees.
- Does the calculator automatically calculate FBA fulfillment fees? — No. Enter the current per-unit quote inclusive of applicable surcharges. Dimensions and weight help document the scenario; dimensions also support a storage volume estimate.
- How is monthly storage estimated? — Choose a monthly amount or multiply packaged cubic feet by average inventory units and the entered monthly rate per cubic foot. Actual storage costs may include additional charges.
- What does break-even ACoS mean? — It is the modeled advertising spend capacity divided by total modeled revenue, after non-ad costs and allocated monthly overhead. It assumes all modeled revenue is ad-attributed for comparison with campaign ACoS.
- How does the FBA and FBM comparison work? — Both scenarios share selling price, units and referral fees. FBA includes entered inbound, placement, fulfillment and storage costs; FBM uses entered merchant shipping instead.
- What does break-even price hold constant? — Monthly units, buyer shipping, gift wrapping, fee quotes and other expenses remain constant. Advertising percentage and referral tiers vary with price.

Source links (dates are existing source records, not fresh verification):
- US selling fees: https://sell.amazon.com/pricing (recorded verification: 2026-12-05)
- Fulfillment by Amazon: https://sell.amazon.com/fulfillment-by-amazon (recorded verification: 2026-12-05)
- Revenue Calculator: https://sell.amazon.com/pricing/estimate (recorded verification: 2026-12-05)
- FBA fulfillment fees: https://sellercentral.amazon.com/gp/help/external/G200209150?locale=en-US (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## youtube-money-rpm-earnings
QA page: http://localhost:3200/tools/business/youtube-money-rpm-earnings
SEO: YouTube Money Calculator – RPM & Earnings | GyaanBucks
Estimate YouTube long-form and Shorts earnings from views and your RPM, calculate historical RPM, compare income scenarios and target views.

Purpose: Estimate monthly creator income from long-form video views and Shorts engaged views using entered RPM assumptions, or estimate watch-page ad revenue using an assumed net ad revenue base.
Audience: YouTube creators, channel managers and digital businesses planning income and content budgets.
Formula: Revenue = views × creator RPM ÷ 1,000. Long-form ad-only estimate = ad impressions × assumed net CPM ÷ 1,000 × 55%. Profit = platform revenue + external income − entered expenses.
Methodology: Monthly revenues are rounded separately to the nearest minor unit; daily averages divide by 30 and annual projections repeat 12 months. Target views are the minimum whole count sufficient under the selected rounded RPM model.

Inputs:
- Choose one currency for all amounts; changing currency does not convert values.
- Enter monthly long-form views and matching creator RPM, plus monthly Shorts engaged views and matching Shorts RPM.
- For an ad-only long-form estimate, enter monetized playbacks, ad impressions and the assumed net ad revenue per thousand impressions before creator share.
- Enter only additional external sponsorship and affiliate income not already counted, plus monthly expenses.
- Set a target monthly profit and rate sensitivity; enter historical revenue and matching views to calculate observed RPM.

Examples:
- Mixed-format monthly creator earnings
  - Long-form views: 100000 undefined
  - Long-form RPM: 4 USD
  - Shorts engaged views: 1000000 undefined
  - Shorts RPM: 0.05 USD
  - Assumption: Illustrative rates only; $200 external sponsorship, $50 affiliate income and $100 expenses.
  - Long-form = 100000 × 4 ÷ 1000 = 400
  - Shorts = 1000000 × 0.05 ÷ 1000 = 50
  - Monthly revenue = 400 + 50 + 200 + 50 = 700
  - Monthly profit = 700 − 100 = 600
  - Expected: USD 600 monthly profit before tax
- Watch-page ad-only scenario
  - Ad impressions: 75000 undefined
  - Assumed net CPM: 6 USD
  - Assumption: Hypothetical net ad revenue base before creator share; not ordinary advertiser CPM.
  - 75000 × 6 ÷ 1000 = 450
  - 450 × 55% = 247.50
  - Expected: USD 247.50 estimated long-form ad-only revenue

Interpretation:
- Platform revenue excludes external income.
- Profit is before income tax and includes only entered expenses.
- Low/high scenarios vary rates, not audience volume or eligibility.
- Target views hold other income and costs fixed.

Common mistakes:
- Applying the platform revenue share to creator-side RPM a second time.
- Using public Shorts plays instead of engaged views.
- Adding memberships or Premium revenue already included in RPM.
- Treating gross advertiser CPM as net ad revenue.

Assumptions and limitations:
- One representative 30-day month; annual estimates repeat 12 months.
- No currency conversion; all amounts use the selected currency.
- The scenario assumes eligible monetization and a stable rate; zero RPM is allowed.
- No channel lookup, subscriber-based prediction, guaranteed RPM or payout schedule.
- No eligibility certification, rights claims, tax withholding or currency conversion.
- No direct Shorts pool calculation or forecast of future policy effects.
- Target long-form views unavailable in ad-only mode because ad impressions per view may vary.
- YouTube announced revised monetization requirements effective February 1, 2027. Check current YouTube Studio eligibility before relying on projections.
- Independent educational tool, not affiliated with YouTube.

FAQs:
- What is the difference between YouTube RPM and CPM? — RPM measures creator revenue per thousand relevant views after revenue share. CPM measures advertiser cost per thousand ad impressions. They use different denominators and revenue bases.
- How do I estimate YouTube Shorts earnings? — Use engaged Shorts views and an observed or assumed creator-side Shorts RPM. Do not use the public play count or multiply by 45% again.
- How much does YouTube pay for one million views? — There is no universal payout. At an illustrative RPM of 4 in your selected currency, one million matching views estimates 4,000 in that currency. Actual eligibility and rates vary.
- How are target income views calculated? — The tool finds the minimum whole views needed to reach the entered monthly profit target, holding expenses, other format income and external revenue fixed.
- Can I add sponsorship and affiliate revenue? — Yes, enter external revenue not already included in the RPM inputs. Do not count the same income twice.
- Do future YouTube policy changes affect this calculator? — Yes, eligibility and actual revenue may change. YouTube has announced new requirements beginning February 1, 2027. The tool estimates hypothetical income and does not determine eligibility.
- Does changing currency convert my earnings? — No. Re-enter all rates and amounts in the selected currency; no exchange-rate service is used.
- Is the result take-home income? — No. Profit subtracts the expenses you enter but does not determine tax liability or actual bank settlement.

Source links (dates are existing source records, not fresh verification):
- Understand ad revenue analytics: https://support.google.com/youtube/answer/9314357 (recorded verification: 2026-12-05)
- YouTube partner earnings overview: https://support.google.com/youtube/answer/72902 (recorded verification: 2026-12-05)
- YouTube Shorts monetization policies: https://support.google.com/youtube/answer/12504220 (recorded verification: 2026-12-05)
- Changes to the YouTube Partner Program: https://support.google.com/youtube/answer/12843009 (recorded verification: 2026-12-05)
- YouTube Partner Program overview and eligibility: https://support.google.com/youtube/answer/72851 (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## tiktok-creator-rewards
QA page: http://localhost:3200/tools/business/tiktok-creator-rewards
SEO: TikTok Money Calculator – Creator Rewards & Earnings | GyaanBucks
Estimate TikTok Creator Rewards from qualified views and your RPM. Compare monthly income, sponsorships, expenses and target views.

Purpose: Estimate Creator Rewards and other TikTok-related income using user-entered qualified views or an assumed qualified share, RPM and expenses.
Audience: Creators and digital businesses planning content budgets.
Formula: RPM-based rewards = qualified views × RPM ÷ 1,000. Estimated qualified views = floor(total views × qualified percentage ÷ 100). Profit = RPM-based rewards + separate additional rewards + external income − expenses.
Methodology: Round RPM-based revenue to the nearest minor unit. Daily average divides by 30 and annual projection repeats 12 identical months. Target counts are minimum whole views under the rounded model.

Inputs:
- Choose a single currency and a representative month.
- Enter total views and actual qualified views from the rewards dashboard, or choose an estimated qualified percentage.
- Enter an assumed or observed creator-side RPM per thousand qualified views.
- Enter additional rewards only if not already included in RPM, plus separate sponsorship, affiliate and other income.
- Enter expenses, target profit, rate sensitivity and matching historical qualified views and reward revenue.

Examples:
- Illustrative monthly creator income
  - Total views: 1000000 undefined
  - Qualified views: 600000 undefined
  - RPM: 0.50 USD
  - Assumption: Hypothetical RPM; $200 sponsorship, $50 affiliate, $100 expenses and no other income.
  - 600000 × 0.50 ÷ 1000 = 300
  - 300 + 200 + 50 − 100 = 450
  - Expected: USD 450 monthly profit before tax

Interpretation:
- Qualified views are not identical to public views.
- Profit includes only entered costs and excludes tax.
- Sensitivity changes RPM only; additional rewards and external income stay fixed.
- Target total views are available in estimated-share mode and hold that share constant.

Common mistakes:
- Assuming all views earn rewards.
- Counting additional rewards twice.
- Using followers as a guaranteed income predictor.
- Treating a hypothetical rate as official pricing.

Assumptions and limitations:
- All amounts use one currency; no FX conversion.
- One representative 30-day month; twelve identical months for annualization.
- Qualified views and RPM are inputs, not verified eligibility.
- No account lookup or eligibility determination.
- No fixed country payout benchmark, automatic gift conversion, tax withholding or settlement estimate.
- No per-video eligibility threshold simulation. Use only reward-eligible qualified views.
- Confirm current regional and account requirements in TikTok Studio.
- Independent educational estimate, not affiliated with TikTok.

FAQs:
- How much does TikTok pay for one million views? — There is no fixed amount. If 600,000 views qualify and RPM is an illustrative 0.50, the RPM-based estimate is 300 in the selected currency.
- Are all TikTok views qualified views? — No. Use the rewards dashboard count for eligible videos, or enter a hypothetical qualified share for planning.
- What is TikTok RPM? — RPM expresses rewards per thousand qualified views. Use a matching creator-side rate rather than advertiser CPM.
- Can I add additional rewards? — Yes, only when these amounts are not already included in the RPM used in the estimate.
- Can I include sponsorships and affiliate income? — Yes. Enter separate monthly amounts not already counted in platform rewards.
- Does the calculator determine Creator Rewards eligibility? — No. Program availability, account standing, age, content and other requirements must be checked separately in TikTok Studio.
- Does switching currency convert earnings? — No. Re-enter amounts in the selected currency.
- Is estimated profit my take-home pay? — No. Taxes, withholding, settlement fees and any omitted expenses are excluded.

Source links (dates are existing source records, not fresh verification):
- Introducing the New Creator Rewards Program: https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program?lang=en (recorded verification: 2026-12-05)
- Creator Rewards Program versus Creator Fund: https://support.tiktok.com/en/business-and-creator/creator-rewards-program/how-is-the-creator-rewards-program-different-from-the-tiktok-creator-fund (recorded verification: 2026-12-05)
- TikTok One: https://support.tiktok.com/en/business-and-creator/tiktok-one (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## instagram-engagement-rate
QA page: http://localhost:3200/tools/business/instagram-engagement-rate
SEO: Instagram Engagement Rate Calculator – Posts & Reels | GyaanBucks
Calculate Instagram engagement by followers, reach or views using likes, comments, saves and shares. Compare post performance and target interactions.

Purpose: Calculate Instagram interaction rates using a consistent set of posts and denominators.
Audience: Instagram creators, agencies and social media managers.
Formula: Average interactions per post = total interactions / posts. Follower rate = total interactions / (posts × followers) × 100. Reach rate = total interactions / summed post reach × 100. View rate = total interactions / summed post views × 100.
Methodology: Use exact whole counts and round displayed rates to two decimals. Target counts round up to the next whole interaction.

Inputs:
- Choose public metrics or private Insights.
- Enter the number of posts and a representative follower count.
- Enter summed likes and comments; in Insights mode also enter saves and shares.
- Optionally enter summed per-post reach and views for exactly the same posts.
- Enter a target follower-based engagement rate.

Examples:
- Ten Instagram posts
  - Posts: 10 undefined
  - Followers: 10000 undefined
  - Interactions: 3000 undefined
  - Summed reach: 50000 undefined
  - Assumption: Same ten posts and reporting window; representative follower count.
  - 3000 / (10 × 10000) × 100 = 3%
  - 3000 / 50000 × 100 = 6%
  - Expected: 3% by followers; 6% by summed reach

Interpretation:
- Follower rate measures average interactions relative to audience size.
- Reach and views are different denominators.
- Interactions are actions, not unique engaged people.

Common mistakes:
- Mixing periods or posts.
- Using account-wide unique reach instead of summed post reach.
- Comparing likes-only and full-interaction rates as if identical.

Assumptions and limitations:
- Follower count is representative of the sample.
- All metrics refer to the same posts and window.
- No account lookup, fake-follower detection or industry benchmarks.
- A missing or zero denominator yields an unavailable rate.
- Repeated actions can produce a rate above 100%.
- Do not treat the output as a unique-person engagement probability.
- Independent tool, not affiliated with Meta.

FAQs:
- How is Instagram engagement rate calculated? — Divide summed interactions by the chosen denominator and multiply by 100. For average per-post follower engagement, the denominator is posts multiplied by followers.
- Can I calculate Reels engagement? — Yes. Enter matching Reels metrics and use summed views or reach for the same sample.
- Can I calculate engagement without Insights? — Yes. Public mode includes likes and comments only. It is a narrower measure than the full Insights mode.
- What is a good Instagram engagement rate? — There is no universal threshold. Compare accounts or time periods with the same formula, content type, audience size and reporting window.
- Can I use account-wide reach? — Not for this per-post aggregate model. Use the sum of reach for the selected posts. Account-wide unique reach is a different metric.
- Can engagement exceed 100 percent? — Yes. Counts measure actions, and a person may perform several actions.

Source links (dates are existing source records, not fresh verification):
- Instagram Insights: Account & Content Performance: https://eventsmanager.facebook.com/business/learn/lessons/instagram-insights-course (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## influencer-engagement-rate
QA page: http://localhost:3200/tools/business/influencer-engagement-rate
SEO: Engagement Rate Calculator – Compare Social Campaigns | GyaanBucks
Calculate engagement by followers, reach, views or impressions. Compare two campaigns, calculate percentage-point differences and plan interaction targets.

Purpose: Compare campaign interaction rates using the same denominator definition.
Audience: Creators, agencies and marketing teams comparing social campaigns.
Formula: Follower rate = interactions / (posts × followers) × 100. Exposure rate = interactions / summed reach, views or impressions × 100. Difference = B rate − A rate in percentage points. Pooled rate = combined interactions / combined denominator × 100.
Methodology: Exact integer counts; display rounded to two decimals; targets rounded up. Comparisons use unrounded ratios.

Inputs:
- Choose single sample or comparison mode.
- Select one denominator for both samples.
- Enter total comparable interactions and number of posts.
- Enter representative followers or summed exposure counts.
- Enter a target rate.

Examples:
- Two campaign samples
  - A: 3000 interactions, 10 posts, 10000 followers undefined
  - B: 1800 interactions, 6 posts, 7500 followers undefined
  - Assumption: Same interaction definition and comparable observation windows.
  - A = 3000 / 100000 × 100 = 3%
  - B = 1800 / 45000 × 100 = 4%
  - B − A = 1 percentage point
  - 4800 / 145000 × 100 = 3.31% pooled
  - Expected: A 3%; B 4%; difference +1 percentage point; pooled 3.31%

Interpretation:
- Percentage points differ from relative percentage change.
- Pooled results weight each sample by its denominator.
- Higher interaction rate does not necessarily mean higher revenue.

Common mistakes:
- Mixing clicks with likes in only one sample.
- Comparing follower rate to impression rate.
- Adding overlapping samples and calling the result unique reach.

Assumptions and limitations:
- Both samples use the same interaction definition and comparable observation periods.
- Pooled rate describes combined exposures, not unique people.
- No live account lookup, automatic benchmark or platform-specific eligibility score.
- Relative change is undefined when A has zero interactions.
- Rates above 100% may reflect multiple actions per exposure.
- Do not interpret an interaction rate as a probability or proof of campaign effectiveness.

FAQs:
- Which denominator should I use? — Choose the denominator that matches your objective and available data. Followers describe audience size; reach, views and impressions describe different exposure measures.
- What is a percentage-point difference? — A rate rising from 3% to 4% rises by one percentage point, or approximately 33.33% relative to its original rate.
- Why is the pooled rate not the average of two rates? — It weights each sample by its denominator. Equal weighting is only equivalent when denominators are equal or the rates coincide.
- How are target interactions calculated? — Multiply the selected denominator by the target percentage divided by 100 and round up to a whole interaction.
- Can engagement exceed 100%? — Yes, if people perform multiple counted actions per exposure. It is not a unique-person probability.
- Can I compare different platforms? — Only interpret the comparison when both samples use equivalent counted actions, denominator definitions and observation windows. Otherwise treat them as separate descriptive metrics.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## tiktok-engagement-rate
QA page: http://localhost:3200/tools/business/tiktok-engagement-rate
SEO: TikTok Engagement Rate Calculator – Video Analytics | GyaanBucks
Calculate TikTok engagement by followers, reach or views using likes, comments, saves and shares. Compare post performance and target interactions.

Purpose: Calculate TikTok interaction rates using a consistent set of posts and denominators.
Audience: TikTok creators, agencies and social media managers.
Formula: Average interactions per post = total interactions / posts. Follower rate = total interactions / (posts × followers) × 100. Reach rate = total interactions / summed post reach × 100. View rate = total interactions / summed post views × 100. Share rate = shares / summed views × 100.
Methodology: Use exact whole counts and round displayed rates to two decimals. Target counts round up to the next whole interaction.

Inputs:
- Choose public metrics or private Studio analytics.
- Enter the number of posts and a representative follower count.
- Enter summed likes, comments and known shares; in Studio analytics mode also enter saves.
- Optionally enter summed per-post reach and views for exactly the same posts.
- Enter a target engagement rate for the follower and view denominators.

Examples:
- Ten TikTok posts
  - Posts: 10 undefined
  - Followers: 10000 undefined
  - Interactions: 3000 undefined
  - Summed reach: 50000 undefined
  - Assumption: Same ten posts and reporting window; representative follower count.
  - 3000 / (10 × 10000) × 100 = 3%
  - 3000 / 50000 × 100 = 6%
  - Expected: 3% by followers; 6% by summed reach

Interpretation:
- Follower rate measures average interactions relative to audience size.
- Reach and views are different denominators.
- Interactions are actions, not unique engaged people.

Common mistakes:
- Mixing periods or posts.
- Using account-wide unique reach instead of summed post reach.
- Comparing likes-only and full-interaction rates as if identical.

Assumptions and limitations:
- Follower count is representative of the sample.
- All metrics refer to the same posts and window.
- No account lookup, fake-follower detection or industry benchmarks.
- A missing or zero denominator yields an unavailable rate.
- Repeated actions can produce a rate above 100%.
- Do not treat the output as a unique-person engagement probability.
- Independent tool, not affiliated with TikTok.

FAQs:
- How is TikTok engagement rate calculated? — Divide summed interactions by the chosen denominator and multiply by 100. For average per-post follower engagement, the denominator is posts multiplied by followers.
- Can I calculate engagement for multiple TikTok videos? — Yes. Enter matching video metrics and use summed views or reach for the same sample.
- Can I calculate engagement without Studio analytics? — Yes. Public mode includes likes, comments and entered shares; it excludes saves. It is a narrower measure than the full Studio analytics mode.
- What is a good TikTok engagement rate? — There is no universal threshold. Compare accounts or time periods with the same formula, content type, audience size and reporting window.
- Can I use account-wide reach? — Not for this per-post aggregate model. Use the sum of reach for the selected posts. Account-wide unique reach is a different metric.
- Can engagement exceed 100 percent? — Yes. Counts measure actions, and a person may perform several actions.

Source links (dates are existing source records, not fresh verification):
- How TikTok recommends content: https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## instagram-money-sponsorship
QA page: http://localhost:3200/tools/business/instagram-money-sponsorship
SEO: Instagram Money Calculator – Sponsorship Rate & Earnings | GyaanBucks
Estimate sponsored post and Reel quotes, agency commission, production costs and monthly creator profit using your own rates.

Purpose: Estimate sponsored content quotes and monthly creator profit from user-entered contract assumptions.
Audience: Instagram creators, agencies and independent content businesses.
Formula: Base quote = flat rate, expected views × CPM / 1000, or expected interactions × CPE. Total quote = base + rights. Contribution = quote − rounded agency commission − production costs. Monthly profit = contribution × deals + affiliate + other income − overhead.
Methodology: Round the base quote and commission to currency minor units per deal. Annual profit repeats twelve identical months. Target deals round up when contribution is positive.

Inputs:
- Select a single currency.
- Choose a flat fee, expected-view CPM or expected-interaction CPE quote.
- Enter the applicable rate and expected exposure if required.
- Enter separately negotiated rights charges, production costs and commission on the full quote.
- Enter monthly deal count, distinct affiliate and other income, overhead and target profit.

Examples:
- Illustrative Reel sponsorship plan
  - Expected views: 50000 undefined
  - Negotiated CPM: 20 USD
  - Rights add-on: 100 USD
  - Deals: 4 undefined
  - Assumption: Hypothetical rates; 10% agency commission on entire quote, $150 production per deal, $200 monthly affiliate income, $100 overhead, no other income.
  - 50000 × 20 / 1000 = 1000
  - 1000 + 100 = 1100
  - 1100 − 110 − 150 = 840
  - 840 × 4 + 200 − 100 = 3460
  - Expected: USD 1100 quote and USD 3460 monthly profit before tax

Interpretation:
- A quote is an estimate, not a guaranteed sponsorship offer.
- Contribution excludes monthly overhead and other income.
- Profit includes only entered costs and excludes taxes.

Common mistakes:
- Treating followers as guaranteed income.
- Double counting usage rights or production fees.
- Confusing a negotiated sponsorship CPM with platform advertising RPM.

Assumptions and limitations:
- All amounts are in one currency without FX conversion.
- Commission applies to the full deal quote.
- Identical deals and stable monthly assumptions.
- No account lookup or live sponsorship benchmarks.
- No automatic gifts, subscriptions, bonuses, tax or payout settlement.
- Target unavailable when a positive income gap cannot be covered by profitable deals.
- Disclose branded content as required by platform policies and applicable law.
- Independent estimate, not affiliated with Meta.

FAQs:
- How much money can an Instagram creator make? — There is no universal amount per follower. Enter your own deal rates, realistic expected views or interactions and separate income sources.
- What is sponsorship CPM? — Here it is a negotiated price per thousand expected views for a branded deliverable, not the platform advertising payout rate.
- How does cost per engagement pricing work? — Multiply expected interactions by the agreed price per interaction. Keep the interaction definition consistent with your contract.
- Can I include usage rights and exclusivity? — Yes. Enter an agreed add-on covering those rights. Duration, placements and exclusivity should be specified in the contract.
- How are agency fees handled? — The assumed percentage is deducted from the full quote for each deal. If your contract uses a different base, adjust your inputs or calculate that fee separately.
- Is the suggested quote a guaranteed market price? — No. It is a scenario based on your entered assumptions and not an official Instagram payout or marketplace benchmark.
- Do paid partnerships need disclosure? — Meta requires branded content disclosure for exchanges of value under its applicable policies. Check local advertising rules and use the appropriate paid partnership label.
- Does currency selection convert amounts? — No. Enter every amount in the selected currency.

Source links (dates are existing source records, not fresh verification):
- Collaborate with creators on Instagram: https://secure.facebook.com/business/instagram/collaborate-with-creators (recorded verification: 2026-12-05)

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## profit-margin
QA page: http://localhost:3200/tools/business/profit-margin
SEO: Profit Margin Calculator – Gross & Net Profit | GyaanBucks
Calculate gross, operating and net profit margins from revenue and costs, or find a selling price for a target gross margin.

Purpose: Calculate gross, operating and net profit margins from revenue and costs, or find a selling price for a target gross margin.
Audience: Retailers, online sellers, service businesses and pricing teams.
Formula: Gross profit = revenue − cost of goods sold. Operating profit = gross profit − operating expenses. Net profit = operating profit − other expenses. Each margin = corresponding profit / revenue × 100. Target price = cost / (1 − target gross margin / 100).
Methodology: Money uses integer cents; percentages round to two decimals for display. Target prices round upward to the next cent when needed, so the exact requested rate is met. Zero denominators return unavailable.

Inputs:
- Choose a currency and actual profit or target gross-margin mode.
- Enter net sales revenue and cost of goods sold for actual results.
- Enter operating expenses and other net expenses (including tax if applicable), without double counting.
- For target pricing, enter positive unit cost and a gross margin below 100%.

Examples:
- Income statement example
  - Revenue or price: 150 USD
  - Cost: 100 USD
  - Operating expenses: 15 USD
  - Other expenses: 5 USD
  - Assumption: All values use the same currency and measurement period or unit.
  - 150 − 100 = 50 gross profit
  - 50 − 15 = 35 operating profit
  - 35 − 5 = 30 modeled net profit
  - 50 / 150 × 100 = 33.33% gross margin; 35 / 150 = 23.33%; 30 / 150 = 20%
  - Expected: Gross margin 33.33%, operating margin 23.33%, net margin 20.00%.

Interpretation:
- Gross margin describes revenue remaining after direct costs.
- Operating margin reflects entered operating expenses.
- Net margin reflects only entered expenses; include applicable interest and taxes for a net income interpretation.

Common mistakes:
- Confusing markup and margin.
- Mixing tax-inclusive sales and tax-exclusive costs.
- Counting the same expense in more than one category.

Assumptions and limitations:
- Use one currency; no exchange-rate conversion.
- Use non-negative amounts for sales and expenses.
- Target price assumes unchanged cost; excludes future demand changes and unentered charges.
- No tax calculation, fee schedules or accounting classification advice.
- Zero denominators have no defined percentage.
- Target mode does not model operating or other expenses.
- Actual profit depends on complete and accurate cost inputs.

FAQs:
- What is the difference between markup and profit margin? — Markup divides profit by cost. Margin divides profit by revenue or selling price.
- Can the result be negative? — Yes. A loss produces a negative percentage when the denominator is positive.
- What if cost or revenue is zero? — A rate with a zero denominator is undefined and displayed as unavailable.
- Can a target gross margin reach 100%? — With a positive cost, a finite selling price cannot achieve a 100% gross margin. Enter a target below 100%.
- Does changing currency convert amounts? — No. Enter all amounts in the selected currency.
- Does the net margin include tax? — Only if you include the applicable tax expense in other expenses. This tool does not calculate tax.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## markup
QA page: http://localhost:3200/tools/business/markup
SEO: Markup Calculator – Selling Price & Percentage | GyaanBucks
Calculate markup on cost, convert markup to margin, or find the minimum selling price for a target markup.

Purpose: Calculate markup on cost, convert markup to margin, or find the minimum selling price for a target markup.
Audience: Retailers, online sellers, service businesses and pricing teams.
Formula: Markup = (selling price − cost) / cost × 100. Gross margin = (selling price − cost) / selling price × 100. Target selling price = cost × (1 + markup / 100).
Methodology: Money uses integer cents; percentages round to two decimals for display. Target prices round upward to the next cent when needed, so the exact requested rate is met. Zero denominators return unavailable.

Inputs:
- Choose a currency and actual markup or target selling-price mode.
- Enter the cost per unit and actual selling price to measure markup.
- Alternatively enter a positive cost and target markup to calculate the minimum selling price.

Examples:
- Retail unit pricing example
  - Revenue or price: 150 USD
  - Cost: 100 USD
  - Assumption: All values use the same currency and measurement period or unit.
  - 150 − 100 = 50 profit
  - 50 / 100 × 100 = 50% markup
  - 50 / 150 × 100 = 33.33% gross margin
  - Expected: 50.00% markup and 33.33% gross margin.

Interpretation:
- Markup measures profit relative to cost, not revenue.
- A 50% markup gives a 33.33% gross margin, not 50%.
- A negative markup indicates selling below cost.

Common mistakes:
- Confusing markup and margin.
- Mixing tax-inclusive sales and tax-exclusive costs.
- Counting the same expense in more than one category.

Assumptions and limitations:
- Use one currency; no exchange-rate conversion.
- Use non-negative amounts for sales and expenses.
- Target price assumes unchanged cost; excludes future demand changes and unentered charges.
- No tax calculation, fee schedules or accounting classification advice.
- Zero denominators have no defined percentage.
- Target mode does not model operating or other expenses.
- Actual profit depends on complete and accurate cost inputs.

FAQs:
- What is the difference between markup and profit margin? — Markup divides profit by cost. Margin divides profit by revenue or selling price.
- Can the result be negative? — Yes. A loss produces a negative percentage when the denominator is positive.
- What if cost or revenue is zero? — A rate with a zero denominator is undefined and displayed as unavailable.
- How is the target selling price rounded? — The result rounds upward to a whole cent so the unrounded achieved markup is at least your target.
- Does changing currency convert amounts? — No. Enter all amounts in the selected currency.
- Which costs should I include in markup? — Use the consistent landed or allocated unit cost relevant to your pricing decision, including direct costs that you intend to recover.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## roi
QA page: http://localhost:3200/tools/business/roi
SEO: ROI Calculator | GyaanBucks
Calculate total investment return, net gain, annualized return and target proceeds from invested capital and costs.

Purpose: Calculate total investment return, net gain, annualized return and target proceeds from invested capital and costs.
Audience: Business owners and people evaluating completed investments.
Formula: ROI = (proceeds − total invested cost) / total invested cost × 100. Annualized return = ((proceeds / total invested cost)^(1 / years) − 1) × 100. Target proceeds = invested cost + target gain.
Methodology: Monetary arithmetic uses integer minor units. Reverse revenue targets round upward and maximum spend rounds downward. Ratios round to two decimal places. Annualized ROI uses a floating-point power and assumes a single initial outflow and final inflow.

Inputs:
- Enter initial investment and all additional investment costs.
- Enter total ending proceeds, including distributions if applicable.
- Enter holding duration in years and desired net gain.

Examples:
- Two-year investment
  - Initial cost: 1000 USD
  - Extra cost: 100 USD
  - Proceeds: 1500 USD
  - Years: 2 years
  - Assumption: All money is expressed in the same currency.
  - 1000 + 100 = 1100 invested
  - 1500 − 1100 = 400 gain
  - 400 / 1100 × 100 = 36.36% ROI
  - Expected: Net gain $400; ROI 36.36%.

Interpretation:
- Positive ROI means proceeds exceeded entered costs.
- Annualization is a compound equivalent, not a prediction.

Common mistakes:
- Ignoring transaction fees or other costs.
- Treating annualized ROI as an internal rate of return for irregular cash flows.

Assumptions and limitations:
- Amounts share a currency and consistent reporting period.
- Annualization assumes all costs at inception and proceeds at the end.
- No tax calculation or exchange-rate conversion.
- No dated cash-flow IRR or investment forecasts.
- Historical or hypothetical returns do not guarantee future performance.

FAQs:
- What is ROI? — Return on investment is net gain divided by total invested cost.
- What if the denominator is zero? — The ratio is undefined and shown as unavailable.
- Can profit be negative? — Yes. Entered costs can exceed the modeled proceeds or contribution.
- Does currency selection convert amounts? — No. Enter consistent amounts in the selected currency.
- What does annualized return mean? — It is the equivalent compound annual return under a single initial cost and final proceeds assumption.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## break-even-roas
QA page: http://localhost:3200/tools/business/break-even-roas
SEO: ROAS & Break-Even ROAS Calculator | GyaanBucks
Calculate advertising revenue return, contribution profit, break-even revenue and affordable ad spend using your contribution margin.

Purpose: Calculate advertising revenue return, contribution profit, break-even revenue and affordable ad spend using your contribution margin.
Audience: Advertisers, ecommerce sellers and marketing teams.
Formula: ROAS = attributed revenue / ad spend. Contribution profit = revenue × contribution margin − ad spend − additional costs. Break-even revenue = (ad spend + additional costs) / contribution margin. Target revenue = (ad spend + additional costs + target profit) / contribution margin. Maximum ad spend = revenue × contribution margin − additional costs − target profit.
Methodology: Monetary arithmetic uses integer minor units. Reverse revenue targets round upward and maximum spend rounds downward. Ratios round to two decimal places. Annualized ROI uses a floating-point power and assumes a single initial outflow and final inflow.

Inputs:
- Enter attributed revenue and advertising spend for the same period.
- Enter contribution margin before advertising and any additional fixed campaign costs.
- Enter desired profit to estimate required revenue and affordable advertising spend.

Examples:
- Advertising campaign
  - Ad spend: 500 USD
  - Revenue: 2000 USD
  - Margin: 40 percent
  - Additional costs: 100 USD
  - Assumption: All money is expressed in the same currency.
  - 2000 × 40% = 800 contribution
  - 800 − 500 − 100 = 200 profit
  - 2000 / 500 = 4.00x ROAS
  - 600 / 0.40 = 1500 break-even revenue
  - Expected: ROAS 4.00x; modeled profit $200; break-even revenue $1,500.

Interpretation:
- ROAS measures revenue, not profit.
- A profitable campaign must cover product and campaign costs.
- The margin-only threshold excludes additional fixed costs; the campaign threshold includes them.

Common mistakes:
- Using gross margin that omits variable fulfillment and payment costs.
- Counting ad spend twice.
- Mixing attributed revenue with unrelated sales.

Assumptions and limitations:
- Amounts share a currency and consistent reporting period.
- Contribution margin excludes advertising and entered additional costs.
- No tax calculation or exchange-rate conversion.
- No attribution verification or automatic platform data import.
- Attribution and contribution margin assumptions materially affect profit.

FAQs:
- What is ROAS? — Return on ad spend is attributed revenue divided by advertising spend.
- What if the denominator is zero? — The ratio is undefined and shown as unavailable.
- Can profit be negative? — Yes. Entered costs can exceed the modeled proceeds or contribution.
- Does currency selection convert amounts? — No. Enter consistent amounts in the selected currency.
- What is break-even ROAS? — It is the revenue-to-ad-spend ratio required to cover modeled costs at the entered contribution margin.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## customer-lifetime-value
QA page: http://localhost:3200/tools/business/customer-lifetime-value
SEO: Customer Lifetime Value (CLV/LTV) Calculator | GyaanBucks
Estimate revenue and gross profit lifetime value, subscription LTV, LTV:CAC ratio and affordable acquisition cost.

Purpose: Estimate revenue and gross profit lifetime value, subscription LTV, LTV:CAC ratio and affordable acquisition cost.
Audience: Business owners, ecommerce operators and subscription business teams.
Formula: Order revenue LTV = order value × annual purchases × lifespan in years. Subscription revenue LTV = monthly revenue per customer ÷ monthly churn fraction. Gross profit LTV = revenue LTV × gross margin. Maximum CAC = gross profit LTV ÷ target ratio.
Methodology: Calculations use integer minor units and exact decimal ratios. Monetary outputs round to cents; affordable CAC rounds down. Ratios are rounded for display only.

Inputs:
- Choose repeat purchases or subscription revenue.
- Enter order value, annual purchase frequency and lifespan, or monthly revenue per customer and monthly churn.
- Enter gross margin, acquisition cost and desired LTV:CAC ratio.

Examples:
- Repeat purchase customer
  - Order value: 100 USD
  - Annual purchases: 4 orders
  - Lifespan: 3 years
  - Margin: 40 percent
  - Assumption: All amounts use the same currency.
  - 100 × 4 × 3 = 1200 revenue LTV
  - 1200 × 40% = 480 gross profit LTV
  - 480 / 3 = 160 maximum CAC at 3:1
  - Expected: Revenue LTV $1,200; gross profit LTV $480; maximum CAC $160.

Interpretation:
- Gross profit LTV excludes overhead, taxes and acquisition costs.
- The ratio compares gross profit LTV with acquisition cost; a target ratio is a user assumption.

Common mistakes:
- Mixing annual churn with monthly revenue.
- Using revenue LTV in a gross profit LTV:CAC ratio.

Assumptions and limitations:
- Stable average behavior and consistent currency.
- Subscription churn is constant and positive; no discounting or expansion revenue.
- No tax calculations or currency conversion.
- No cohort-specific survival curves or discounted cash-flow LTV.
- Results are estimates, not guarantees.

FAQs:
- What is customer lifetime value? — It is estimated revenue or gross profit over a customer relationship.
- What if monthly churn is zero? — The constant-churn model has no finite lifetime at zero churn.
- Is a 3:1 LTV:CAC ratio mandatory? — No. It is a planning assumption; appropriate targets depend on the business.
- Does currency selection convert amounts? — No. Enter all amounts in the same selected currency.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.

## customer-acquisition-cost
QA page: http://localhost:3200/tools/business/customer-acquisition-cost
SEO: Customer Acquisition Cost (CAC) Calculator | GyaanBucks
Calculate blended and paid-media customer acquisition cost, acquisition payback, LTV:CAC and target marketing budgets.

Purpose: Calculate blended and paid-media customer acquisition cost, acquisition payback, LTV:CAC and target marketing budgets.
Audience: Business owners, ecommerce operators and subscription business teams.
Formula: Blended CAC = total acquisition costs ÷ new customers. Paid-media CAC = advertising spend ÷ paid customers. Payback months = blended CAC ÷ monthly gross profit per customer. Budget = target customers × target CAC.
Methodology: Calculations use integer minor units and exact decimal ratios. Monetary outputs round to cents; affordable CAC rounds down. Ratios are rounded for display only.

Inputs:
- Enter acquisition expenses for a consistent period, without duplication.
- Enter all new customers and the subset attributed to paid media.
- Enter gross profit LTV, monthly gross profit per customer and budget targets.

Examples:
- Monthly acquisition campaign
  - Total acquisition spend: 8000 USD
  - New customers: 100 customers
  - Assumption: All amounts use the same currency.
  - 3000 + 2000 + 2000 + 1000 = 8000 total costs
  - 8000 / 100 = 80 blended CAC
  - Expected: Blended CAC $80.

Interpretation:
- Blended CAC includes all entered acquisition expenses.
- Paid-media CAC includes ad spend only; it is not a fully loaded channel CAC.
- Payback estimates how long gross profit takes to recover acquisition cost.

Common mistakes:
- Counting existing customers as new customers.
- Counting expenses twice or mixing reporting periods.

Assumptions and limitations:
- Stable average behavior and consistent currency.
- Costs and attributed customers are measured over consistent periods.
- No tax calculations or currency conversion.
- No automatic attribution or marketing platform integrations.
- Results are estimates, not guarantees.

FAQs:
- What is customer acquisition cost? — It is the acquisition expense per new customer.
- What if no new customers were acquired? — CAC is undefined and shown as unavailable.
- Is a 3:1 LTV:CAC ratio mandatory? — No. It is a planning assumption; appropriate targets depend on the business.
- Does currency selection convert amounts? — No. Enter all amounts in the same selected currency.

Source links (dates are existing source records, not fresh verification):
- No platform-specific rates in this contract; check mathematical definitions and user assumptions.

- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.
