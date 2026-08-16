# 3D and Motion Specification

## Principle
3D is an enhancement, not a dependency.

## Good 3D use cases
1. subtle threat-activity globe
2. network topology visualization
3. small abstract ARES-X system core

Do not build a full-screen 3D environment.

## Performance
- cap device pixel ratio
- limit particles
- lazy-load 3D
- pause when tab is hidden
- avoid multiple WebGL canvases
- provide static fallback
- respect `prefers-reduced-motion`

## Background
Use subtle animated grids, scanlines, particles or ambient gradients. Keep the frequency low enough that text remains readable.

## Smooth UX
Use native smooth scrolling where appropriate and short page transitions. Long investigation pages should use sticky sections and progressive rendering.
