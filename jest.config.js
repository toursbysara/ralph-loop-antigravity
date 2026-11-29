/** @type {import('jest').Config} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/test'],
    testMatch: ['**/*.test.ts'],
    moduleFileExtensions: ['ts', 'js'],
    moduleNameMapper: {
        '^vscode$': '<rootDir>/test/mocks/vscode.ts',
    },
    collectCoverageFrom: ['src/**/*.ts'],
};
