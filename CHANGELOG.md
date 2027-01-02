# CHANGELOG

## 4.3.0

This release has 1 new feature. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **calendar-day:** read, check and write a local calendar day

## 4.2.2

This release has 1 improvement. 6 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Improved

- **async:** format a stack trace only when an operation fails

## 4.2.1

This release has 1 fix. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### Fixed

- **type:** resolve ExtractEventMap on overloads past the instantiation depth limit

## 4.2.0

This release has 2 new features, 1 fix and 4 documentation changes. 9 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- add abort-scoped abortableAll and abortableRace
- add bounded-concurrency asyncMap, Semaphore and Mutex

### Fixed

- **async-events:** stop once leaking a listener and infer the event map of an instance

### Documentation

- add the Support section with the Buy Me a Coffee button
- refresh the See also table and add abort-controller-x
- add the README badge line
- **event-loop-turn:** drop the dead link to the ported package's repository

## 4.1.0

This release has 1 new feature and 2 documentation changes. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### New

- **event-loop-turn:** yield a macrotask through a MessageChannel

### Documentation

- **changelog:** regroup the raw release notes for readers
- **changelog:** name the APIs the 4.0.0 breaking change affects

## 4.0.0

This release has 1 breaking change.

### Breaking changes

- return null rather than undefined for "no value": `getDebugSwitch` returns `null` for an unknown id, and `TwoWayMap.getKey` and `TwoWayMap.getValue` return `null` for a missing entry, instead of `undefined`.

## 3.1.0

This release has 1 new feature, 1 fix and 1 documentation change.

### New

- **disposable:** return DisposableEx from every API that hands out a disposable

### Fixed

- **async-events:** let a caller generic over the event name forward its listener

### Documentation

- **changelog:** regroup the published release notes for readers

## 3.0.0

This release has 1 breaking change, 2 fixes and 3 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Breaking changes

- make interface members readonly

### Fixed

- **async:** stop convertAsyncToSync growing its stack trace on every call
- recover stacks when source maps fail

### Documentation

- add a Changelog section to the README
- add See also comparison with similar libraries
- add issue-filing instructions for AI agents

## 2.0.0

This release has 1 breaking change.

### Breaking changes

- **debug:** remove showInitialDebugMessage

## 1.7.0

This release has 1 new feature.

### New

- **debug:** export isDebugNamespaceEnabled and formatDebugGuideReference

## 1.6.2

This release has 2 fixes and 1 documentation change. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **debug:** print no initial debug message while the plugin's debug messages are disabled
- **path:** return the drive root from resolve instead of /F:

### Documentation

- point the debug console recipes and the state-slot doc at obsidian-lib

## 1.6.1

This release has 1 fix.

### Fixed

- **error:** keep printError from hiding the error it prints

## 1.6.0

This release has 1 new feature and 2 documentation changes. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **debug:** let Library.init take debug namespace aliases

### Documentation

- check guide snippets and retired obsidian-dev-utils references
- replace the docs site logo and favicon with the approved mark

## 1.5.0

This release has 1 new feature.

### New

- add an api-contract verifier, objectGuard/optionsGuard and exact-optional objectTypeGuard

## 1.4.0

This release has 1 new feature.

### New

- **debug-switches:** add a debug switch registry

## 1.3.0

This release has 1 new feature and 1 documentation change. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **type-guards:** add type-guard combinators and a vendor-bound schema builder

### Documentation

- show the package logo as the home page hero image

## 1.2.0

This release has 1 new feature and 1 documentation change.

### New

- **async:** add an app-wide switch for runWithTimeout's default termination

### Documentation

- link mnaoumov.dev/typescript-lib from the README

## 1.1.1

This release has 1 documentation change. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### Documentation

- publish the documentation site at mnaoumov.dev/typescript-lib

## 1.1.0

This release has 1 new feature.

### New

- **api-contract:** add the api-contract subpath

## 1.0.1

This release has 1 documentation change. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Documentation

- drop the stale note about the seeded lock holding obsidian 1.13.1

## 1.0.0

- Initial release as a standalone repository: the package moved out of the [`obsidian-dev-utils`](https://github.com/mnaoumov/obsidian-dev-utils) workspace with its history, and its version line restarts at `1.0.0`
