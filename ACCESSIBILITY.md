# Accessibility

3DInsights aims to make its learning and spatial-inspection experiences usable by as many people as possible. Accessibility is an ongoing engineering requirement, not a compliance claim.

## Current status

- The project has not yet undergone an independent WCAG conformance audit. No WCAG level or compliance status is claimed here.
- Keyboard support, visible focus, semantic controls, form labels, contrast, and reduced-motion behaviour should be considered when changing interface components.
- The 3D viewer is inherently spatial and may be harder to operate without a pointer or with assistive technology. Where practical, provide text descriptions, metadata, or equivalent non-canvas information.
- Accessibility can vary between routes and features; do not assume that one accessible component makes the whole application accessible.

## Reporting an accessibility barrier

Please open an issue in the [3DInsights repository](https://github.com/erasmusedwardobeth/3DInsights/issues) and include:

1. The page or feature where the barrier occurs.
2. The assistive technology, browser, and input method involved, if known.
3. The steps needed to reproduce the problem.
4. What you expected to happen and what happened instead.

Avoid including private or sensitive information in issue reports.

## Contributor expectations

Before merging interface changes:

- Check that interactive elements work with a keyboard.
- Preserve meaningful headings, landmarks, labels, and accessible names.
- Keep focus visible and avoid keyboard traps.
- Respect reduced-motion preferences.
- Provide text alternatives for meaningful non-text content.
- Do not communicate state or meaning through colour alone.
- Test at narrow viewport sizes and with browser zoom.

This document records project intent and known limitations. It is not a substitute for testing each feature or conducting a formal accessibility audit.
