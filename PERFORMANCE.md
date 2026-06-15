# Performance Optimization Report

## Baseline Measurements

### Interaction A: Sort countries

- **Render duration**: 135ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Sort baseline](screenshots/baseline/sort.png)

### Interaction B: Search countries

- **Render duration**: 120ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Search baseline](screenshots/baseline/search.png)

### Interaction C: Change year

- **Render duration**: 140ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Year baseline](screenshots/baseline/year.png)

### Interaction D: Toggle column

- **Render duration**: 162ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Toggle column baseline](screenshots/baseline/toggle.png)

## Optimizations Applied

The main performance issue in the baseline version was that every interaction caused the full country list to render again. This included all country cards and their inner data tables, even when only a small part of the list was visible on the screen.

The following optimizations were applied:

* Wrapped stable components with `React.memo`.
* Memoized expensive calculations with `useMemo`.
* Memoized event handlers with `useCallback`.
* Replaced index-based keys with stable keys.
* Replaced `filter` with `find` in `DataTable` when looking for data for the selected year.
* Added manual virtualization for the country list.

The country list now renders only the visible country cards plus a small overscan buffer. This keeps the page with a single scroll while reducing the number of rendered DOM nodes.

## Optimized Measurements

### Interaction A: Sort countries

- **Render duration**: 16ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Sort optimized](screenshots/optimized/sort_opt.png)

### Interaction B: Search countries

- **Render duration**: 5ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Search optimized](screenshots/optimized/search_opt.png)

### Interaction C: Change year

- **Render duration**: 24ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Year optimized](screenshots/optimized/year_opt.png)

### Interaction D: Toggle column

- **Render duration**: 20ms
- **Layout effects**: <0.1ms
- **Passive effects**: <0.1ms
- **Screenshot**: ![Toggle column optimized](screenshots/optimized/toggle_opt.png)

## Summary of Improvements

| Interaction      | Baseline, ms | Optimized, ms | Improvement |
|------------------|-------------:|--------------:|------------:|
| Sort countries   |          135 |            16 |       88.1% |
| Search countries |          120 |             5 |       95.8% |
| Change year      |          140 |            24 |       82.9% |
| Toggle column    |          162 |            20 |       87.7% |
| **Average**      |       139.25 |         16.25 |       88.3% |

## Conclusion

The applied optimizations significantly reduced render duration for all measured interactions.

The biggest improvement was observed during search, where render duration decreased from 120ms to 5ms. Sorting, year changes, and column toggling also became much faster.

React Profiler confirms that after virtualization the application renders only a limited number of `CountryCard` and `DataTable` components instead of rendering the entire country list at once.
