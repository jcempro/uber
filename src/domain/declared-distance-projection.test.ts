/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {ExactRational} from './exact';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredDistance} from './declared-distance-projection';
const limits={maxInputLength:256,maxDigits:64};
const declaration:DeclaredProportionalDistanceLink={
  "kind": "declared-proportional-total-distance",
  "id": " link ",
  "reason": " hipótese explícita ",
  "provenance": {
    "kind": "illustrative-hypothesis",
    "source": " Premissa sintética, sem prova física ",
    "date": null,
    "competence": null,
    "scope": {
      "kind": "vehicle",
      "vehicleId": "v"
    },
    "reliability": "conditional"
  },
  "creditedRevenuePerTotalKilometerParameterId": "r",
  "connectedHoursPerTotalKilometerParameterId": "t"
};
const parameters:NumericParameter[]=[
  {
    "id": "r",
    "name": "Coeficiente sintético",
    "unit": "BRL/km",
    "category": "fixture",
    "input": {
      "status": "provided",
      "value": "1.25"
    },
    "provenance": {
      "kind": "illustrative-hypothesis",
      "source": " Premissa sintética, sem prova física ",
      "date": null,
      "competence": null,
      "scope": {
        "kind": "vehicle",
        "vehicleId": "v"
      },
      "reliability": "conditional"
    },
    "required": true,
    "constraints": {
      "minimum": "0",
      "maximum": null,
      "minimumInclusive": true,
      "maximumInclusive": true
    },
    "dependencies": []
  },
  {
    "id": "t",
    "name": "Coeficiente sintético",
    "unit": "h/km",
    "category": "fixture",
    "input": {
      "status": "provided",
      "value": ".5"
    },
    "provenance": {
      "kind": "illustrative-hypothesis",
      "source": " Premissa sintética, sem prova física ",
      "date": null,
      "competence": null,
      "scope": {
        "kind": "scenario",
        "scenarioId": "s"
      },
      "reliability": "conditional"
    },
    "required": true,
    "constraints": {
      "minimum": "0",
      "maximum": null,
      "minimumInclusive": true,
      "maximumInclusive": true
    },
    "dependencies": []
  }
];
const context={"vehicleId":"v","scenarioId":"s"};
const cases:readonly {k:ExactRational;normalized:ExactRational;revenue:ExactRational;hours:ExactRational}[]=[
  {
    "k": {
      "numerator": "12",
      "denominator": "1"
    },
    "normalized": {
      "numerator": "12",
      "denominator": "1"
    },
    "revenue": {
      "numerator": "15",
      "denominator": "1"
    },
    "hours": {
      "numerator": "6",
      "denominator": "1"
    }
  },
  {
    "k": {
      "numerator": "6",
      "denominator": "4"
    },
    "normalized": {
      "numerator": "3",
      "denominator": "2"
    },
    "revenue": {
      "numerator": "15",
      "denominator": "8"
    },
    "hours": {
      "numerator": "3",
      "denominator": "4"
    }
  },
  {
    "k": {
      "numerator": "0",
      "denominator": "1"
    },
    "normalized": {
      "numerator": "0",
      "denominator": "1"
    },
    "revenue": {
      "numerator": "0",
      "denominator": "1"
    },
    "hours": {
      "numerator": "0",
      "denominator": "1"
    }
  }
];
describe('Projecao declarada - matematica central',()=>{
  it('link válido, 3 fixtures, status conditional, produtos ExactRational', () => {
    const link = resolveDeclaredProportionalDistanceLink(declaration, parameters, limits, context);
    expect(link.status).toBe('parameters-checked');

    for (const fixture of cases) {
      const result = projectDeclaredDistance(link, fixture.k, limits);
      expect(result.status).toBe('conditional');
      expect(result.kind).toBe('projection');
      expect(result.financialAdmission).toBe('not-evaluated');
      expect(result.physicalAdmission).toBe('not-evaluated');
      expect(result.distanceBasis).toBe('total-distance');
      expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
      expect(result.totalKilometers).toStrictEqual(fixture.normalized);
      expect(result.creditedRevenue).toStrictEqual({ status: 'ready', value: fixture.revenue });
      expect(result.connectedHours).toStrictEqual({ status: 'ready', value: fixture.hours });
      expect(Object.is(result.link, link)).toBe(true);
      if (result.status === 'conditional') {
        expect(Object.is(result.totalKilometers, result.normalization.value)).toBe(true);
      }
    }
  });
});
