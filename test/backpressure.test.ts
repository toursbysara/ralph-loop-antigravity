import { Backpressure } from '../src/backpressure';
import { BackpressureResult } from '../src/types';

describe('Backpressure.formatFailures', () => {
    it('returns null when all checks pass', () => {
        const backpressure = new Backpressure();
        const results: BackpressureResult[] = [
            { type: 'test', passed: true, output: 'ok', exitCode: 0 },
        ];

        expect(backpressure.formatFailures(results)).toBeNull();
    });

    it('formats failed checks with type, exit code and output', () => {
        const backpressure = new Backpressure();
        const results: BackpressureResult[] = [
            { type: 'lint', passed: false, output: 'unused variable', exitCode: 1 },
        ];

        expect(backpressure.formatFailures(results)).toBe(
            '## ⚠️ Backpressure Validation Failures\n' +
            'The following checks failed after the previous iteration. Please fix these issues:\n\n' +
            '### LINT FAILED (exit code 1)\n```\nunused variable\n```',
        );
    });
});
