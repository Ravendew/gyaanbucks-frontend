export type AmortizationPayment = {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
};

export type MortgageResult = {
  principal: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: AmortizationPayment[];
  yearlyRows: Array<{
    year: number;
    payment: number;
    balance: number;
  }>;
};

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateMortgage(
  propertyPrice: number,
  downPayment: number,
  annualInterestRate: number,
  tenureYears: number,
): MortgageResult | null {
  const principal = roundCurrency(propertyPrice - downPayment);
  const months = tenureYears * 12;

  if (
    !Number.isFinite(propertyPrice) ||
    !Number.isFinite(downPayment) ||
    !Number.isFinite(annualInterestRate) ||
    !Number.isFinite(tenureYears) ||
    propertyPrice <= 0 ||
    downPayment < 0 ||
    principal <= 0 ||
    annualInterestRate < 0 ||
    !Number.isInteger(months) ||
    months <= 0
  ) {
    return null;
  }

  const monthlyRate = annualInterestRate / 1_200;
  const calculatedPayment =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * (1 + monthlyRate) ** months) /
        ((1 + monthlyRate) ** months - 1);
  const monthlyPayment = roundCurrency(calculatedPayment);

  const schedule: AmortizationPayment[] = [];
  let balance = principal;

  for (let month = 1; month <= months; month += 1) {
    const interest = roundCurrency(balance * monthlyRate);
    const payment =
      month === months
        ? roundCurrency(balance + interest)
        : Math.min(monthlyPayment, roundCurrency(balance + interest));
    const principalPaid = roundCurrency(payment - interest);
    balance = month === months ? 0 : roundCurrency(Math.max(0, balance - principalPaid));

    schedule.push({
      month,
      payment,
      principal: principalPaid,
      interest,
      balance,
    });
  }

  const totalPayment = roundCurrency(
    schedule.reduce((sum, payment) => sum + payment.payment, 0),
  );
  const totalInterest = roundCurrency(totalPayment - principal);
  const yearlyRows = Array.from({ length: Math.ceil(months / 12) }, (_, index) => {
    const yearPayments = schedule.slice(index * 12, (index + 1) * 12);
    return {
      year: index + 1,
      payment: roundCurrency(
        yearPayments.reduce((sum, payment) => sum + payment.payment, 0),
      ),
      balance: yearPayments.at(-1)?.balance ?? 0,
    };
  });

  return {
    principal,
    monthlyPayment,
    totalPayment,
    totalInterest,
    schedule,
    yearlyRows,
  };
}
