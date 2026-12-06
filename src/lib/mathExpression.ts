export type AngleMode = 'degrees' | 'radians';

type Token =
  | { type: 'number'; value: number }
  | { type: 'identifier'; value: string }
  | { type: 'operator'; value: string }
  | { type: 'leftParen' }
  | { type: 'rightParen' };

const MAX_EXPRESSION_LENGTH = 200;

export function isSupportedMathInput(value: string): boolean {
  return value.length <= MAX_EXPRESSION_LENGTH && /^[0-9+\-*/×÷%^().\sπa-z]*$/i.test(value);
}

function tokenize(expression: string): Token[] {
  const normalized = expression
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('π', 'pi');

  if (!normalized.trim() || normalized.length > MAX_EXPRESSION_LENGTH) {
    throw new Error('Invalid expression');
  }

  const tokens: Token[] = [];
  let index = 0;

  while (index < normalized.length) {
    const char = normalized[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (/[0-9.]/.test(char)) {
      const start = index;
      let decimalPoints = 0;
      while (index < normalized.length && /[0-9.]/.test(normalized[index])) {
        if (normalized[index] === '.') decimalPoints += 1;
        index += 1;
      }
      const raw = normalized.slice(start, index);
      if (decimalPoints > 1 || raw === '.') throw new Error('Invalid number');
      const value = Number(raw);
      if (!Number.isFinite(value)) throw new Error('Invalid number');
      tokens.push({ type: 'number', value });
      continue;
    }

    if (/[a-z]/i.test(char)) {
      const start = index;
      while (index < normalized.length && /[a-z]/i.test(normalized[index])) {
        index += 1;
      }
      tokens.push({
        type: 'identifier',
        value: normalized.slice(start, index).toLowerCase(),
      });
      continue;
    }

    if ('+-*/^%'.includes(char)) {
      tokens.push({ type: 'operator', value: char });
      index += 1;
      continue;
    }
    if (char === '(') {
      tokens.push({ type: 'leftParen' });
      index += 1;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'rightParen' });
      index += 1;
      continue;
    }

    throw new Error('Unsupported character');
  }

  return tokens;
}

class Parser {
  private index = 0;
  private readonly tokens: Token[];
  private readonly angleMode: AngleMode;

  constructor(tokens: Token[], angleMode: AngleMode) {
    this.tokens = tokens;
    this.angleMode = angleMode;
  }

  parse(): number {
    const value = this.parseExpression();
    if (this.index !== this.tokens.length) throw new Error('Unexpected token');
    return this.ensureFinite(value);
  }

  private current() {
    return this.tokens[this.index];
  }

  private consume() {
    const token = this.tokens[this.index];
    this.index += 1;
    return token;
  }

  private isOperator(...values: string[]) {
    const token = this.current();
    return token?.type === 'operator' && values.includes(token.value);
  }

  private parseExpression(): number {
    let value = this.parseTerm();
    while (this.isOperator('+', '-')) {
      const operator = this.consume() as Extract<Token, { type: 'operator' }>;
      const right = this.parseTerm();
      value = operator.value === '+' ? value + right : value - right;
    }
    return this.ensureFinite(value);
  }

  private parseTerm(): number {
    let value = this.parseUnary();
    while (this.isOperator('*', '/')) {
      const operator = this.consume() as Extract<Token, { type: 'operator' }>;
      const right = this.parseUnary();
      if (operator.value === '/' && right === 0) throw new Error('Division by zero');
      value = operator.value === '*' ? value * right : value / right;
    }
    return this.ensureFinite(value);
  }

  private parseUnary(): number {
    const token = this.current();
    if (token?.type === 'operator' && ['+', '-'].includes(token.value)) {
      this.consume();
      const value = this.parseUnary();
      return token.value === '-' ? -value : value;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    let value = this.parsePostfix();
    if (this.isOperator('^')) {
      this.consume();
      value = Math.pow(value, this.parseUnary());
    }
    return this.ensureFinite(value);
  }

  private parsePostfix(): number {
    let value = this.parsePrimary();
    while (this.isOperator('%')) {
      this.consume();
      value /= 100;
    }
    return value;
  }

  private parsePrimary(): number {
    const token = this.consume();
    if (!token) throw new Error('Missing value');

    if (token.type === 'number') return token.value;
    if (token.type === 'leftParen') {
      const value = this.parseExpression();
      if (this.consume()?.type !== 'rightParen') throw new Error('Missing parenthesis');
      return value;
    }
    if (token.type !== 'identifier') throw new Error('Expected value');
    if (token.value === 'pi') return Math.PI;

    if (!['sin', 'cos', 'tan', 'sqrt'].includes(token.value)) {
      throw new Error('Unknown function');
    }
    if (this.consume()?.type !== 'leftParen') throw new Error('Missing function parenthesis');
    const argument = this.parseExpression();
    if (this.consume()?.type !== 'rightParen') throw new Error('Missing function parenthesis');

    if (token.value === 'sqrt') {
      if (argument < 0) throw new Error('Invalid square root');
      return Math.sqrt(argument);
    }

    const angle =
      this.angleMode === 'degrees' ? (argument * Math.PI) / 180 : argument;
    if (token.value === 'sin') return Math.sin(angle);
    if (token.value === 'cos') return Math.cos(angle);
    if (Math.abs(Math.cos(angle)) < 1e-12) throw new Error('Undefined tangent');
    return Math.tan(angle);
  }

  private ensureFinite(value: number) {
    if (!Number.isFinite(value)) throw new Error('Non-finite result');
    return value;
  }
}

export function evaluateMathExpression(
  expression: string,
  angleMode: AngleMode = 'degrees',
): number {
  return new Parser(tokenize(expression), angleMode).parse();
}

export function formatMathResult(value: number): string {
  if (!Number.isFinite(value)) throw new Error('Non-finite result');
  const normalized = Math.abs(value) < 1e-12 ? 0 : value;
  return String(Number(normalized.toPrecision(12)));
}
