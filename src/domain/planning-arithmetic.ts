/** MPL-2.0 · RCF §§7 e 9.1. */
import type { ExactLimits, ExactRational } from './exact';
import { calculateExactProduct } from './exact-product';
import { calculateExactSum } from './exact-sum';
import type { NumericConstraints, NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';

export type Metric = { readonly status: 'ready'; readonly value: ExactRational }
  | { readonly status: 'unavailable'; readonly reason: string };

export function planningArithmetic(limits: ExactLimits) {
  function read(input: NumericInput, constraints: NumericConstraints, label: string): Metric {
    const result = resolveNumericInput(input, constraints, limits);
    if (result.status === 'ready') return result;
    const reason = result.status === 'invalid' ? result.validation.message : result.reason;
    return { status: 'unavailable', reason: label + ' — ' + reason };
  }

  function arithmetic(operation: 'multiply' | 'divide' | 'add' | 'subtract', left: Metric, right: Metric): Metric {
    if (left.status === 'unavailable') return left;
    if (right.status === 'unavailable') return right;
    if (operation === 'add' || operation === 'subtract') return calculateExactSum(operation, left.value, right.value, limits);
    return calculateExactProduct(operation, left.value, right.value, limits);
  }

  return { read, arithmetic };
}
