const configuration = {
    get: <T>(_key: string, defaultValue: T): T => defaultValue,
    update: async () => undefined,
};

export const workspace = {
    workspaceFolders: undefined,
    getConfiguration: () => configuration,
};

export const window = {
    createOutputChannel: () => ({
        appendLine: () => undefined,
        show: () => undefined,
        dispose: () => undefined,
    }),
};
