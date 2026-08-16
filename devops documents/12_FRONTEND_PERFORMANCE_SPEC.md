# Frontend Performance Specification

## Goal
Smooth operation on a normal student laptop.

## Rules
- avoid unnecessary React renders
- paginate or virtualize large event lists
- lazy-load 3D
- render charts only when useful/visible
- batch high-frequency WebSocket updates
- use skeleton/loading states
- cache server state where appropriate
- avoid continuous expensive effects

## Important
Never use fake data merely to make the UI look active. Security information must represent real application state.

Set performance budgets after measuring the actual implementation.
