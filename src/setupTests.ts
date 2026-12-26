import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Keep the existing Jest-style mocks working under Vitest.
Object.assign(globalThis, { jest: vi });
