import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest';

import type {
  AsyncEventRef,
  AsyncEventSource,
  CallbackArguments
} from './async-events.ts';
import type { StringKeys } from './type.ts';

import {
  AsyncEvents,
  mixinAsyncEvents,
  subscribeAsyncDisposableEvent
} from './async-events.ts';
import { noopAsync } from './function.ts';
import { castTo } from './object-utils.ts';
import { assertNonNullable } from './type-guards.ts';

describe('AsyncEvents', () => {
  let events: AsyncEvents;

  beforeEach(() => {
    events = new AsyncEvents();
    vi.spyOn(window, 'setTimeout').mockReturnValue(castTo<ReturnType<typeof window.setTimeout>>(0));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('on / trigger', () => {
    it('should register and fire callback with correct args', () => {
      const callback = vi.fn();
      events.on('test', callback);
      events.trigger('test', 'hello', 42);
      expect(callback).toHaveBeenCalledOnce();
      expect(callback).toHaveBeenCalledWith('hello', 42);
    });

    it('should call multiple listeners in registration order', () => {
      const order: number[] = [];
      events.on('test', () => {
        order.push(1);
      });
      events.on('test', () => {
        order.push(2);
      });
      events.on('test', () => {
        order.push(3);
      });
      events.trigger('test');
      expect(order).toEqual([1, 2, 3]);
    });

    it('should not fire listeners for a different event name', () => {
      const callback = vi.fn();
      events.on('event-a', callback);
      events.trigger('event-b');
      expect(callback).not.toHaveBeenCalled();
    });

    it('should handle triggering an event with no listeners', () => {
      expect(() => {
        events.trigger('nonexistent');
      }).not.toThrow();
    });
  });

  describe('off', () => {
    it('should not call the removed listener after off', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      events.on('test', callback1);
      events.on('test', callback2);
      events.off('test', callback1);
      events.trigger('test');
      expect(callback1).not.toHaveBeenCalled();
    });

    it('should still call remaining listeners after off removes another', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      events.on('test', callback1);
      events.on('test', callback2);
      events.off('test', callback1);
      events.trigger('test');
      expect(callback2).toHaveBeenCalledOnce();
    });

    it('should do nothing when removing a listener for nonexistent event', () => {
      const callback = vi.fn();
      expect(() => {
        events.off('nonexistent', callback);
      }).not.toThrow();
    });

    it('should do nothing when removing a callback that was never registered', () => {
      const registered = vi.fn();
      const notRegistered = vi.fn();
      events.on('test', registered);
      events.off('test', notRegistered);
      events.trigger('test');
      expect(registered).toHaveBeenCalledOnce();
    });

    it('should clean up the event entry when the last handler is removed', () => {
      const callback = vi.fn();
      events.on('cleanup-test', callback);
      events.off('cleanup-test', callback);
      events.trigger('cleanup-test');
      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('offref', () => {
    it('should remove a listener by event reference', () => {
      const callback = vi.fn();
      const reference = events.on('test', callback);
      events.offref(reference);
      events.trigger('test');
      expect(callback).not.toHaveBeenCalled();
    });

    it('should not remove other listeners when removing a specific ref', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      const reference1 = events.on('test', callback1);
      events.on('test', callback2);
      events.offref(reference1);
      events.trigger('test');
      expect(callback1).not.toHaveBeenCalled();
    });

    it('should still call remaining listeners after removing a specific ref', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      const reference1 = events.on('test', callback1);
      events.on('test', callback2);
      events.offref(reference1);
      events.trigger('test');
      expect(callback2).toHaveBeenCalledOnce();
    });

    it('should do nothing when removing a ref for nonexistent event', () => {
      const reference = events.on('test', vi.fn());
      events.offref(reference);
      // Removing again should not throw
      expect(() => {
        events.offref(reference);
      }).not.toThrow();
    });
  });

  describe('once', () => {
    it('should fire the callback only once', () => {
      const callback = vi.fn();
      events.once('test', callback);
      events.trigger('test');
      events.trigger('test');
      events.trigger('test');
      expect(callback).toHaveBeenCalledOnce();
    });

    it('should pass correct arguments to the once callback', () => {
      const callback = vi.fn();
      events.once('test', callback);
      events.trigger('test', 'arg1', 99);
      expect(callback).toHaveBeenCalledWith('arg1', 99);
    });

    it('should return a ref that can be used to cancel before firing', () => {
      const callback = vi.fn();
      const reference = events.once('test', callback);
      events.offref(reference);
      events.trigger('test');
      expect(callback).not.toHaveBeenCalled();
    });

    it('should leave no listener behind when cancelled by offref', () => {
      const reference = events.once('test', vi.fn());
      events.offref(reference);
      expect(getEventReferencesMap(events).size).toBe(0);
    });

    it('should leave no listener behind when cancelled by off', () => {
      const callback = vi.fn();
      events.once('test', callback);
      events.off('test', callback);
      expect(getEventReferencesMap(events).size).toBe(0);
    });

    it('should leave no listener behind once fired', async () => {
      events.once('test', vi.fn());
      events.trigger('test');
      expect(getEventReferencesMap(events).size).toBe(0);

      const asyncCallback = vi.fn();
      events.once('test', asyncCallback);
      await events.triggerAsync('test');
      await events.triggerAsync('test');
      expect(asyncCallback).toHaveBeenCalledOnce();
      expect(getEventReferencesMap(events).size).toBe(0);
    });

    it('should fire only once when its callback triggers the same event again', async () => {
      const callback = vi.fn(() => {
        events.trigger('test');
      });
      events.once('test', callback);
      events.trigger('test');
      expect(callback).toHaveBeenCalledOnce();

      const asyncCallback = vi.fn(async () => {
        await events.triggerAsync('test');
      });
      events.once('test', asyncCallback);
      await events.triggerAsync('test');
      expect(asyncCallback).toHaveBeenCalledOnce();
    });

    it('should not fire when an earlier listener of the same trigger cancels it', async () => {
      const callback = vi.fn();
      let reference: AsyncEventRef | undefined;
      events.on('test', () => {
        assertNonNullable(reference);
        events.offref(reference);
      });
      reference = events.once('test', callback);
      events.trigger('test');
      expect(callback).not.toHaveBeenCalled();

      reference = events.once('test', callback);
      await events.triggerAsync('test');
      expect(callback).not.toHaveBeenCalled();
    });

    it('should not fire when an earlier once listener cancels it and empties the event', () => {
      const callback = vi.fn();
      const references: AsyncEventRef[] = [];
      events.once('test', () => {
        for (const reference of references) {
          events.offref(reference);
        }
      });
      references.push(events.once('test', callback));
      events.trigger('test');
      expect(callback).not.toHaveBeenCalled();
      expect(getEventReferencesMap(events).size).toBe(0);
    });
  });

  describe('on with thisArg', () => {
    it('should pass the correct this context to the callback', () => {
      const context = { value: 42 };
      let receivedThis: unknown;
      events.on('test', function $function(this: unknown): void {
        // eslint-disable-next-line @typescript-eslint/no-this-alias, consistent-this, unicorn/no-this-assignment -- Need to capture `this` for testing.
        receivedThis = this;
      }, context);
      events.trigger('test');
      expect(receivedThis).toBe(context);
    });

    it('should pass the correct this context for once callbacks', () => {
      const context = { id: 'once-context' };
      let receivedThis: unknown;
      events.once('test', function $function(this: unknown): void {
        // eslint-disable-next-line @typescript-eslint/no-this-alias, consistent-this, unicorn/no-this-assignment -- Need to capture `this` for testing.
        receivedThis = this;
      }, context);
      events.trigger('test');
      expect(receivedThis).toBe(context);
    });
  });

  describe('trigger error handling', () => {
    it('should catch errors and defer via window.setTimeout', () => {
      const error = new Error('callback error');
      events.on('test', () => {
        throw error;
      });
      events.trigger('test');
      expect(vi.mocked(window.setTimeout)).toHaveBeenCalledOnce();
      expect(vi.mocked(window.setTimeout)).toHaveBeenCalledWith(expect.any(Function), 0);
    });

    it('should rethrow the error from the deferred function', () => {
      const error = new Error('callback error');
      events.on('test', () => {
        throw error;
      });
      events.trigger('test');

      const firstCall = vi.mocked(window.setTimeout).mock.calls[0];
      assertNonNullable(firstCall);
      const deferredFunction = firstCall[0] as () => void;
      expect(() => {
        deferredFunction();
      }).toThrow(error);
    });

    it('should call all listeners even if one throws', () => {
      const callback1 = vi.fn(() => {
        throw new Error('oops');
      });
      const callback2 = vi.fn();
      events.on('test', callback1);
      events.on('test', callback2);
      events.trigger('test');
      expect(callback1).toHaveBeenCalledOnce();
      expect(callback2).toHaveBeenCalledOnce();
    });

    it('should defer exactly one error when one listener throws', () => {
      vi.fn(() => {
        throw new Error('oops');
      });
      const callback1 = vi.fn(() => {
        throw new Error('oops');
      });
      const callback2 = vi.fn();
      events.on('test', callback1);
      events.on('test', callback2);
      events.trigger('test');
      expect(vi.mocked(window.setTimeout)).toHaveBeenCalledOnce();
    });
  });

  describe('triggerAsync', () => {
    it('should fire async callbacks in order', async () => {
      const order: number[] = [];
      events.on('test', async () => {
        await noopAsync();
        order.push(1);
      });
      events.on('test', async () => {
        await noopAsync();
        order.push(2);
      });
      await events.triggerAsync('test');
      expect(order).toEqual([1, 2]);
    });

    it('should pass arguments to async callbacks', async () => {
      const callback = vi.fn(noopAsync);
      events.on('test', callback);
      await events.triggerAsync('test', 'async-arg');
      expect(callback).toHaveBeenCalledWith('async-arg');
    });

    it('should catch errors from async callbacks and defer via window.setTimeout', async () => {
      const error = new Error('async error');
      events.on('test', async () => {
        await noopAsync();
        throw error;
      });
      await events.triggerAsync('test');
      expect(vi.mocked(window.setTimeout)).toHaveBeenCalledOnce();
    });

    it('should rethrow the async error from the deferred function', async () => {
      const error = new Error('async error');
      events.on('test', async () => {
        await noopAsync();
        throw error;
      });
      await events.triggerAsync('test');
      const firstCall = vi.mocked(window.setTimeout).mock.calls[0];
      assertNonNullable(firstCall);
      const deferredFunction = firstCall[0] as () => void;
      expect(() => {
        deferredFunction();
      }).toThrow(error);
    });

    it('should continue calling remaining async listeners even if one throws', async () => {
      const callback1 = vi.fn(async () => {
        await noopAsync();
        throw new Error('oops');
      });
      const callback2 = vi.fn(noopAsync);
      events.on('test', callback1);
      events.on('test', callback2);
      await events.triggerAsync('test');
      expect(callback1).toHaveBeenCalledOnce();
      expect(callback2).toHaveBeenCalledOnce();
    });

    it('should handle triggering async with no listeners', async () => {
      await expect(events.triggerAsync('nonexistent')).resolves.toBeUndefined();
    });
  });

  describe('tryTrigger', () => {
    it('should call the callback from the event ref with correct args', () => {
      const callback = vi.fn();
      const reference = events.on('test', callback);
      events.tryTrigger(reference, [10, 'hello']);
      expect(callback).toHaveBeenCalledWith(10, 'hello');
    });

    it('should apply thisArg from the event ref', () => {
      const context = { name: 'ctx' };
      let receivedThis: unknown;
      const reference = events.on('test', function $function(this: unknown): void {
        // eslint-disable-next-line @typescript-eslint/no-this-alias, consistent-this, unicorn/no-this-assignment -- Need to capture `this` for testing.
        receivedThis = this;
      }, context);
      events.tryTrigger(reference, []);
      expect(receivedThis).toBe(context);
    });

    it('should catch errors and defer via window.setTimeout', () => {
      const error = new Error('try error');
      const reference = events.on('test', () => {
        throw error;
      });
      events.tryTrigger(reference, []);
      expect(vi.mocked(window.setTimeout)).toHaveBeenCalledOnce();
    });

    it('should rethrow the error from the deferred function in tryTrigger', () => {
      const error = new Error('try error');
      const reference = events.on('test', () => {
        throw error;
      });
      events.tryTrigger(reference, []);
      const firstCall = vi.mocked(window.setTimeout).mock.calls[0];
      assertNonNullable(firstCall);
      const deferredFunction = firstCall[0] as () => void;
      expect(() => {
        deferredFunction();
      }).toThrow(error);
    });

    it('should catch async rejection and defer via window.setTimeout', async () => {
      const error = new Error('async try error');
      const reference = events.on('test', () => Promise.reject(error));
      events.tryTrigger(reference, []);
      await noopAsync();
      const firstCall = vi.mocked(window.setTimeout).mock.calls[0];
      assertNonNullable(firstCall);
      const deferredFunction = firstCall[0] as () => void;
      expect(() => {
        deferredFunction();
      }).toThrow(error);
    });
  });

  describe('tryTriggerAsync', () => {
    it('should call the async callback from the event ref with correct args', async () => {
      const callback = vi.fn(noopAsync);
      const reference = events.on('test', callback);
      await events.tryTriggerAsync(reference, ['async-arg']);
      expect(callback).toHaveBeenCalledWith('async-arg');
    });

    it('should apply thisArg from the event ref', async () => {
      const context = { name: 'async-ctx' };
      let receivedThis: unknown;
      const reference = events.on('test', async function $function(this: unknown): Promise<void> {
        await noopAsync();
        // eslint-disable-next-line @typescript-eslint/no-this-alias, consistent-this, unicorn/no-this-assignment -- Need to capture `this` for testing.
        receivedThis = this;
      }, context);
      await events.tryTriggerAsync(reference, []);
      expect(receivedThis).toBe(context);
    });

    it('should catch async errors and defer via window.setTimeout', async () => {
      const error = new Error('async try error');
      const reference = events.on('test', async () => {
        await noopAsync();
        throw error;
      });
      await events.tryTriggerAsync(reference, []);
      expect(vi.mocked(window.setTimeout)).toHaveBeenCalledOnce();
    });

    it('should rethrow the async error from the deferred function in tryTriggerAsync', async () => {
      const error = new Error('async try error');
      const reference = events.on('test', async () => {
        await noopAsync();
        throw error;
      });
      await events.tryTriggerAsync(reference, []);
      const firstCall = vi.mocked(window.setTimeout).mock.calls[0];
      assertNonNullable(firstCall);
      const deferredFunction = firstCall[0] as () => void;
      expect(() => {
        deferredFunction();
      }).toThrow(error);
    });
  });

  describe('event ref structure', () => {
    it('should have asyncEvents pointing to the events instance', () => {
      const callback = vi.fn();
      const reference = events.on('my-event', callback, 'myThis');
      expect(reference.asyncEventSource).toBe(events);
    });

    it('should have callback pointing to the registered function', () => {
      const callback = vi.fn();
      const reference = events.on('my-event', callback, 'myThis');
      expect(reference.callback).toBe(callback);
    });

    it('should have name matching the event name', () => {
      const callback = vi.fn();
      const reference = events.on('my-event', callback, 'myThis');
      expect(reference.name).toBe('my-event');
    });

    it('should have thisArg matching the provided context', () => {
      const callback = vi.fn();
      const reference = events.on('my-event', callback, 'myThis');
      expect(reference.thisArgument).toBe('myThis');
    });

    it('should have undefined thisArg when not provided', () => {
      const reference = events.on('test', vi.fn());
      expect(reference.thisArgument).toBeUndefined();
    });
  });
});

interface TestEventMap {
  readonly greet: [name: string];
  readonly save: [];
}

type TestEventName = keyof TestEventMap;

class Base {
  public baseValue = 42;
}

class MixedIn extends mixinAsyncEvents<TestEventMap>()(Base) {
  public doTrigger(name: string, ...$arguments: unknown[]): void {
    this.trigger(castTo<TestEventName>(name), ...castTo<TestEventMap[TestEventName]>($arguments));
  }

  public async doTriggerAsync(name: string, ...$arguments: unknown[]): Promise<void> {
    await this.triggerAsync(castTo<TestEventName>(name), ...castTo<TestEventMap[TestEventName]>($arguments));
  }

  public doTryTrigger(eventRef: AsyncEventRef, $arguments: unknown[]): void {
    this.tryTrigger(eventRef, $arguments);
  }

  public async doTryTriggerAsync(eventRef: AsyncEventRef, $arguments: unknown[]): Promise<void> {
    await this.tryTriggerAsync(eventRef, $arguments);
  }
}

describe('mixinAsyncEvents', () => {
  let instance: MixedIn;

  beforeEach(() => {
    instance = new MixedIn();
    vi.spyOn(window, 'setTimeout').mockReturnValue(castTo<ReturnType<typeof window.setTimeout>>(0));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should preserve base class properties', () => {
    expect(instance.baseValue).toBe(42);
  });

  it('should delegate on/off/once to internal AsyncEvents', () => {
    const callback = vi.fn();
    const reference = instance.on('greet', callback);
    instance.doTrigger('greet', 'Alice');
    expect(callback).toHaveBeenCalledWith('Alice');

    instance.off('greet', callback);
    instance.doTrigger('greet', 'Bob');
    expect(callback).toHaveBeenCalledOnce();

    const onceCallback = vi.fn();
    instance.once('save', onceCallback);
    instance.doTrigger('save');
    instance.doTrigger('save');
    expect(onceCallback).toHaveBeenCalledOnce();

    expect(reference.asyncEventSource).toBeDefined();
  });

  it('should delegate offref', () => {
    const callback = vi.fn();
    const reference = instance.on('greet', callback);
    instance.offref(reference);
    instance.doTrigger('greet', 'Alice');
    expect(callback).not.toHaveBeenCalled();
  });

  it('should delegate triggerAsync', async () => {
    const callback = vi.fn(() => noopAsync());
    instance.on('save', callback);
    await instance.doTriggerAsync('save');
    expect(callback).toHaveBeenCalledOnce();
  });

  it('should delegate tryTrigger', () => {
    const callback = vi.fn();
    const reference = instance.on('greet', callback);
    instance.doTryTrigger(reference, ['Alice']);
    expect(callback).toHaveBeenCalledWith('Alice');
  });

  it('should delegate tryTriggerAsync', async () => {
    const callback = vi.fn(() => noopAsync());
    const reference = instance.on('save', callback);
    await instance.doTryTriggerAsync(reference, []);
    expect(callback).toHaveBeenCalledOnce();
  });
});

interface PingEventMap {
  readonly ping: [value: number];
}

describe('subscribeAsyncDisposableEvent', () => {
  it('should return an AsyncDisposableEx that offrefs the AsyncEventRef on dispose', async () => {
    const events = new AsyncEvents<PingEventMap>();
    const callback = vi.fn<(value: number) => void>();

    const disposable = subscribeAsyncDisposableEvent({
      asyncEventSource: events,
      callback,
      name: 'ping'
    });

    events.trigger('ping', 1);
    expect(callback).toHaveBeenCalledWith(1);

    await disposable.asyncDispose();
    callback.mockClear();
    events.trigger('ping', 2);
    expect(callback).not.toHaveBeenCalled();
  });
});

interface ForwardedEventMap {
  readonly load: [id: number, shouldForce: boolean];
  readonly save: [data: string];
}

class ForwardingEmitter extends AsyncEvents<ForwardedEventMap> {
  public emit<Name extends StringKeys<ForwardedEventMap>>(name: Name, ...payload: ForwardedEventMap[Name]): void {
    this.trigger(name, ...payload);
  }
}

function subscribeForwarded<Name extends StringKeys<ForwardedEventMap>>(
  source: AsyncEventSource<ForwardedEventMap>,
  name: Name,
  listener: (...payload: ForwardedEventMap[Name]) => void
): AsyncEventRef {
  return source.on(name, listener);
}

describe('CallbackArguments', () => {
  it('should resolve a typed map to the declared tuple and an untyped map to unknown[]', () => {
    expectTypeOf<CallbackArguments<ForwardedEventMap, 'save'>>().toEqualTypeOf<[data: string]>();
    expectTypeOf<CallbackArguments<ForwardedEventMap, 'load' | 'save'>>().toEqualTypeOf<[data: string] | [id: number, shouldForce: boolean]>();
    expectTypeOf<CallbackArguments<Record<string, unknown[]>, 'anything'>>().toEqualTypeOf<unknown[]>();
  });

  it('should let a caller generic over the event name forward its listener and payload', () => {
    const emitter = new ForwardingEmitter();
    const saveListener = vi.fn<(data: string) => void>();
    const loadListener = vi.fn<(id: number, shouldForce: boolean) => void>();

    subscribeForwarded(emitter, 'save', saveListener);
    subscribeForwarded(emitter, 'load', loadListener);
    emitter.emit('save', 'data');
    emitter.emit('load', 1, true);

    expect(saveListener).toHaveBeenCalledWith('data');
    expect(loadListener).toHaveBeenCalledWith(1, true);
  });

  it('should still reject a listener or payload that does not match the event', () => {
    const emitter = new ForwardingEmitter();
    // @ts-expect-error -- `save` carries a string, not a number.
    emitter.on('save', (_data: number) => undefined);
    // @ts-expect-error -- `load` takes an id and a flag.
    emitter.emit('load', 'not-a-number', true);
    expect(emitter).toBeInstanceOf(ForwardingEmitter);
  });
});

describe('subscribeAsyncDisposableEvent typing on an AsyncEvents instance', () => {
  it('should infer the event map of an AsyncEvents instance', async () => {
    const events = new AsyncEvents<PingEventMap>();
    const callback = vi.fn<(value: number) => void>();

    const disposable = subscribeAsyncDisposableEvent({
      asyncEventSource: events,
      callback: (value) => {
        expectTypeOf(value).toEqualTypeOf<number>();
        callback(value);
      },
      name: 'ping'
    });

    subscribeAsyncDisposableEvent({
      asyncEventSource: events,
      callback: noopAsync,
      // @ts-expect-error -- `zzz` is not an event of the map.
      name: 'zzz'
    });

    subscribeAsyncDisposableEvent({
      asyncEventSource: events,
      // @ts-expect-error -- `ping` carries a number, not a string.
      callback: (_value: string) => undefined,
      name: 'ping'
    });

    events.trigger('ping', 1);
    expect(callback).toHaveBeenCalledWith(1);
    await disposable.asyncDispose();
  });
});

interface EventReferencesMapHolder {
  readonly eventReferencesMap: Map<string, AsyncEventRef[]>;
}

function getEventReferencesMap(events: AsyncEvents): Map<string, AsyncEventRef[]> {
  return castTo<EventReferencesMapHolder>(events).eventReferencesMap;
}
