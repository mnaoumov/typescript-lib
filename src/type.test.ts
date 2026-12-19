import {
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest';

import type {
  ExactKeys,
  ExactMembers,
  ExtractEventMap,
  PropertyValues,
  StringKeys
} from './type.ts';

import { TypeAsserter } from './type.ts';

// Obsidian's `Workspace.on` has 17 overloads in the public API and about 50 once `obsidian-typings` augments it;
// 64 overloads is past the instantiation depth (50) a non-tail-recursive overload split could reach.
interface ManyOverloadEvents {
  readonly on:
    & (
      (name: 'event-0', callback: (value0: string, index: number) => void) => void
    )
    & (
      (name: 'event-1', callback: (value1: string, index: number) => void) => void
    )
    & (
      (name: 'event-2', callback: (value2: string, index: number) => void) => void
    )
    & (
      (name: 'event-3', callback: (value3: string, index: number) => void) => void
    )
    & (
      (name: 'event-4', callback: (value4: string, index: number) => void) => void
    )
    & (
      (name: 'event-5', callback: (value5: string, index: number) => void) => void
    )
    & (
      (name: 'event-6', callback: (value6: string, index: number) => void) => void
    )
    & (
      (name: 'event-7', callback: (value7: string, index: number) => void) => void
    )
    & (
      (name: 'event-8', callback: (value8: string, index: number) => void) => void
    )
    & (
      (name: 'event-9', callback: (value9: string, index: number) => void) => void
    )
    & (
      (name: 'event-10', callback: (value10: string, index: number) => void) => void
    )
    & (
      (name: 'event-11', callback: (value11: string, index: number) => void) => void
    )
    & (
      (name: 'event-12', callback: (value12: string, index: number) => void) => void
    )
    & (
      (name: 'event-13', callback: (value13: string, index: number) => void) => void
    )
    & (
      (name: 'event-14', callback: (value14: string, index: number) => void) => void
    )
    & (
      (name: 'event-15', callback: (value15: string, index: number) => void) => void
    )
    & (
      (name: 'event-16', callback: (value16: string, index: number) => void) => void
    )
    & (
      (name: 'event-17', callback: (value17: string, index: number) => void) => void
    )
    & (
      (name: 'event-18', callback: (value18: string, index: number) => void) => void
    )
    & (
      (name: 'event-19', callback: (value19: string, index: number) => void) => void
    )
    & (
      (name: 'event-20', callback: (value20: string, index: number) => void) => void
    )
    & (
      (name: 'event-21', callback: (value21: string, index: number) => void) => void
    )
    & (
      (name: 'event-22', callback: (value22: string, index: number) => void) => void
    )
    & (
      (name: 'event-23', callback: (value23: string, index: number) => void) => void
    )
    & (
      (name: 'event-24', callback: (value24: string, index: number) => void) => void
    )
    & (
      (name: 'event-25', callback: (value25: string, index: number) => void) => void
    )
    & (
      (name: 'event-26', callback: (value26: string, index: number) => void) => void
    )
    & (
      (name: 'event-27', callback: (value27: string, index: number) => void) => void
    )
    & (
      (name: 'event-28', callback: (value28: string, index: number) => void) => void
    )
    & (
      (name: 'event-29', callback: (value29: string, index: number) => void) => void
    )
    & (
      (name: 'event-30', callback: (value30: string, index: number) => void) => void
    )
    & (
      (name: 'event-31', callback: (value31: string, index: number) => void) => void
    )
    & (
      (name: 'event-32', callback: (value32: string, index: number) => void) => void
    )
    & (
      (name: 'event-33', callback: (value33: string, index: number) => void) => void
    )
    & (
      (name: 'event-34', callback: (value34: string, index: number) => void) => void
    )
    & (
      (name: 'event-35', callback: (value35: string, index: number) => void) => void
    )
    & (
      (name: 'event-36', callback: (value36: string, index: number) => void) => void
    )
    & (
      (name: 'event-37', callback: (value37: string, index: number) => void) => void
    )
    & (
      (name: 'event-38', callback: (value38: string, index: number) => void) => void
    )
    & (
      (name: 'event-39', callback: (value39: string, index: number) => void) => void
    )
    & (
      (name: 'event-40', callback: (value40: string, index: number) => void) => void
    )
    & (
      (name: 'event-41', callback: (value41: string, index: number) => void) => void
    )
    & (
      (name: 'event-42', callback: (value42: string, index: number) => void) => void
    )
    & (
      (name: 'event-43', callback: (value43: string, index: number) => void) => void
    )
    & (
      (name: 'event-44', callback: (value44: string, index: number) => void) => void
    )
    & (
      (name: 'event-45', callback: (value45: string, index: number) => void) => void
    )
    & (
      (name: 'event-46', callback: (value46: string, index: number) => void) => void
    )
    & (
      (name: 'event-47', callback: (value47: string, index: number) => void) => void
    )
    & (
      (name: 'event-48', callback: (value48: string, index: number) => void) => void
    )
    & (
      (name: 'event-49', callback: (value49: string, index: number) => void) => void
    )
    & (
      (name: 'event-50', callback: (value50: string, index: number) => void) => void
    )
    & (
      (name: 'event-51', callback: (value51: string, index: number) => void) => void
    )
    & (
      (name: 'event-52', callback: (value52: string, index: number) => void) => void
    )
    & (
      (name: 'event-53', callback: (value53: string, index: number) => void) => void
    )
    & (
      (name: 'event-54', callback: (value54: string, index: number) => void) => void
    )
    & (
      (name: 'event-55', callback: (value55: string, index: number) => void) => void
    )
    & (
      (name: 'event-56', callback: (value56: string, index: number) => void) => void
    )
    & (
      (name: 'event-57', callback: (value57: string, index: number) => void) => void
    )
    & (
      (name: 'event-58', callback: (value58: string, index: number) => void) => void
    )
    & (
      (name: 'event-59', callback: (value59: string, index: number) => void) => void
    )
    & (
      (name: 'event-60', callback: (value60: string, index: number) => void) => void
    )
    & (
      (name: 'event-61', callback: (value61: string, index: number) => void) => void
    )
    & (
      (name: 'event-62', callback: (value62: string, index: number) => void) => void
    )
    & (
      (name: 'event-63', callback: (value63: string, index: number) => void) => void
    )
    & ((name: string, callback: (...data: unknown[]) => unknown) => void);
}

interface TestEvents {
  readonly on: ((name: 'bar', callback: (isEnabled: boolean) => void) => void) & ((name: 'foo', callback: (a: string, b: number) => void) => void) & ((name: string, callback: (...data: unknown[]) => unknown) => void);
}

describe('ExtractEventMap', () => {
  it('should split an `on` method with more overloads than the instantiation depth limit', () => {
    // The 64 indices of a 64-element tuple, as string literals.
    type ManyEventName = `event-${Exclude<keyof [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], keyof unknown[]>}`;

    expectTypeOf<keyof ExtractEventMap<ManyOverloadEvents>>().toEqualTypeOf<ManyEventName>();
    expectTypeOf<ExtractEventMap<ManyOverloadEvents>['event-0']>().toEqualTypeOf<[value0: string, index: number]>();
    expectTypeOf<ExtractEventMap<ManyOverloadEvents>['event-63']>().toEqualTypeOf<[value63: string, index: number]>();
  });

  it('should derive an event map from the overloaded on method, dropping the wide catch-all', () => {
    expectTypeOf<ExtractEventMap<TestEvents>['foo']>().toEqualTypeOf<[string, number]>();
    expectTypeOf<ExtractEventMap<TestEvents>['bar']>().toEqualTypeOf<[boolean]>();
    // The wide `on(name: string, …)` overload is dropped, so the keys are exactly the literal event names.
    expectTypeOf<keyof ExtractEventMap<TestEvents>>().toEqualTypeOf<'bar' | 'foo'>();
  });
});

describe('StringKeys', () => {
  it('should extract string keys from an object type', () => {
    interface TestType {
      readonly a: number;
      readonly b: string;
    }
    expectTypeOf<StringKeys<TestType>>().toEqualTypeOf<'a' | 'b'>();
  });
});

describe('PropertyValues', () => {
  it('should extract value types from an object type', () => {
    interface TestType {
      readonly a: number;
      readonly b: string;
    }
    expectTypeOf<PropertyValues<TestType>>().toEqualTypeOf<number | string>();
  });
});

describe('ExactMembers', () => {
  it('should accept exact match', () => {
    expectTypeOf<ExactMembers<'a' | 'b', readonly ['a', 'b']>>().toEqualTypeOf<readonly ['a', 'b']>();
  });

  it('should produce error string for missing members', () => {
    type Result = ExactMembers<'a' | 'b' | 'c', readonly ['a', 'b']>;
    expectTypeOf<Result>().toBeString();
  });

  it('should produce error string for invalid members', () => {
    type Result = ExactMembers<'a' | 'b', readonly ['a', 'b', 'c']>;
    expectTypeOf<Result>().toBeString();
  });

  it('should produce error string for duplicate members', () => {
    type Result = ExactMembers<'a' | 'b', readonly ['a', 'b', 'a']>;
    expectTypeOf<Result>().toBeString();
  });
});

describe('ExactKeys', () => {
  it('should accept exact keys', () => {
    interface TestType {
      readonly x: number;
      readonly y: string;
    }
    expectTypeOf<ExactKeys<TestType, readonly ['x', 'y']>>().toEqualTypeOf<readonly ['x', 'y']>();
  });

  it('should produce error string for missing keys', () => {
    interface TestType {
      readonly a: number;
      readonly b: string;
      readonly c: boolean;
    }
    type Result = ExactKeys<TestType, readonly ['a', 'b']>;
    expectTypeOf<Result>().toBeString();
  });
});

describe('new TypeAsserter().assertAllKeys', () => {
  it('should return frozen array of keys for a matching type', () => {
    interface TestType {
      readonly a: number;
      readonly b: string;
      readonly c: boolean;
    }
    const keys = new TypeAsserter<TestType>().assertAllKeys(['a', 'b', 'c']);
    expect(keys).toEqual(['a', 'b', 'c']);
  });

  it('should return a frozen array', () => {
    interface TestType {
      readonly x: number;
      readonly y: string;
    }
    const keys = new TypeAsserter<TestType>().assertAllKeys(['x', 'y']);
    expect(Object.isFrozen(keys)).toBe(true);
  });

  it('should accept keys in any order', () => {
    interface TestType {
      readonly a: number;
      readonly b: string;
      readonly c: boolean;
    }
    const keys = new TypeAsserter<TestType>().assertAllKeys(['c', 'a', 'b']);
    expect(keys).toEqual(['c', 'a', 'b']);
  });

  it('should return a copy, not the original array', () => {
    interface TestType {
      readonly a: number;
    }
    const original = ['a'] as const;
    const keys = new TypeAsserter<TestType>().assertAllKeys(original);
    expect(keys).not.toBe(original);
  });
});

describe('new TypeAsserter().assertAllMembers', () => {
  it('should return frozen array of members for a matching union', () => {
    type TestUnion = 'a' | 'b' | 'c';
    const members = new TypeAsserter<TestUnion>().assertAllMembers(['a', 'b', 'c']);
    expect(members).toEqual(['a', 'b', 'c']);
  });

  it('should return a frozen array', () => {
    type TestUnion = 1 | 2;
    const members = new TypeAsserter<TestUnion>().assertAllMembers([1, 2]);
    expect(Object.isFrozen(members)).toBe(true);
  });

  it('should accept members in any order', () => {
    type TestUnion = 'x' | 'y' | 'z';
    const members = new TypeAsserter<TestUnion>().assertAllMembers(['z', 'x', 'y']);
    expect(members).toEqual(['z', 'x', 'y']);
  });

  it('should handle numeric union members', () => {
    type NumericUnion = 1 | 2 | 3;
    const members = new TypeAsserter<NumericUnion>().assertAllMembers([1, 2, 3]);
    expect(members).toEqual([1, 2, 3]);
  });

  it('should handle mixed string and number union members', () => {
    type MixedUnion = 'a' | 1;
    const members = new TypeAsserter<MixedUnion>().assertAllMembers([1, 'a']);
    expect(members).toEqual([1, 'a']);
  });
});

describe('TypeAsserter method availability', () => {
  it('exposes assertAllKeys but disables assertAllMembers for an object type', () => {
    interface ObjectShape {
      readonly a: 1;
    }
    expectTypeOf<TypeAsserter<ObjectShape>['assertAllKeys']>().not.toBeNever();
    expectTypeOf<TypeAsserter<ObjectShape>['assertAllMembers']>().toBeNever();
  });

  it('exposes assertAllMembers but disables assertAllKeys for a literal-key union', () => {
    expectTypeOf<TypeAsserter<'a' | 'b'>['assertAllMembers']>().not.toBeNever();
    expectTypeOf<TypeAsserter<'a' | 'b'>['assertAllKeys']>().toBeNever();
  });
});
