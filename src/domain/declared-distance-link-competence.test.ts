/** MPL-2.0; RCF4/8.4/8.5; FT-003.44.5.4b.2. Expectativas do contrato independente; Proxy monitora três campos e tentativa adicional de congelamento da fonte emprestada. */
import {describe,expect,it} from 'vitest';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {compareDeclaredDistanceLinkCompetence} from './declared-distance-link-competence';

describe('Competência literal do vínculo', () => {
  it('fonte indisponível não lê dependências nem congela entrada', () => {
    const source = resolveDeclaredProportionalDistanceLink(null, [], {maxInputLength:0,maxDigits:64});
    expect(source).toMatchObject({"status":"unavailable","code":"invalid-budget"});
    let nestedReads = 0;
    let freezeAttempts = 0;
    const watched = new Proxy(source, {
      get(target, property, receiver) {
        if (property === 'link' || property === 'revenue' || property === 'time') {
          nestedReads++;
          throw new Error('nested read blocked');
        }
        return Reflect.get(target, property, receiver);
      },
      preventExtensions(): never {
        freezeAttempts++;
        throw new Error('freeze blocked');
      }
    });
    const result = compareDeclaredDistanceLinkCompetence(watched);
    expect(result.source).toBe(watched);
    expect(result.revenue).toEqual({ status: 'unavailable', code: 'link-unavailable' });
    expect(result.time).toEqual({ status: 'unavailable', code: 'link-unavailable' });
    expect(result.periodCompatibility).toBe('not-evaluated');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(nestedReads).toBe(0);
    expect(freezeAttempts).toBe(0);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.revenue)).toBe(true);
    expect(Object.isFrozen(result.time)).toBe(true);
  });
});
