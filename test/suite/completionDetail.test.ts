import * as assert from 'assert';
import type { CompletionItem, CompletionList } from 'vscode';

type NodeModuleLoader = {
  _load: (request: string, parent: unknown, isMain: boolean) => unknown;
};

// Minimal stand-in for the VS Code API so the completion middleware can be
// exercised outside of the editor.
const vscodeStub = {
  MarkdownString: class {},
  Uri: {},
  ViewColumn: {},
  commands: {},
  env: {},
  window: {},
  workspace: { getConfiguration: () => ({ get: () => undefined }) },
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeModule = require('module') as NodeModuleLoader;
const originalLoad = nodeModule._load;
nodeModule._load = function (request, parent, isMain) {
  if (request === 'vscode') {
    return vscodeStub;
  }
  return originalLoad.call(nodeModule, request, parent, isMain);
};

// Loaded after the vscode stub is installed. Restore the loader right away so
// the extension host keeps using the real vscode module when it activates the
// extension.
let DocsBrowser: {
  completionLinksMiddlewareHook: (
    document: unknown,
    position: unknown,
    context: unknown,
    token: unknown,
    next: () => Promise<CompletionList>,
  ) => Promise<CompletionList>;
  completionResolveMiddlewareHook?: (
    item: CompletionItem,
    token: unknown,
    next: () => Promise<CompletionItem>,
  ) => Promise<CompletionItem>;
};
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  DocsBrowser = require('../../src/docsBrowser');
} finally {
  nodeModule._load = originalLoad;
}

function itemWithDetail(detail: string): CompletionItem {
  return { label: 'EndOfInput', detail };
}

suite('Completion detail formatting', () => {
  test('completion middleware joins type signature and provenance with a space', async () => {
    const item = itemWithDetail(':: ErrorItem t\nfrom Relude');
    const next = () => Promise.resolve({ items: [item], isIncomplete: false });
    const result = await DocsBrowser.completionLinksMiddlewareHook({}, {}, {}, {}, next);
    assert.strictEqual(result.items[0].detail, ':: ErrorItem t from Relude');
  });

  test('resolve middleware joins type signature and provenance with a space', async () => {
    const resolveHook = DocsBrowser.completionResolveMiddlewareHook;
    assert.ok(resolveHook);
    const item = itemWithDetail(':: ErrorItem t\nfrom Relude');
    const next = () => Promise.resolve(item);
    const result = await resolveHook(item, {}, next);
    assert.strictEqual(result.detail, ':: ErrorItem t from Relude');
  });

  test('resolve middleware drops a trailing line break', async () => {
    const resolveHook = DocsBrowser.completionResolveMiddlewareHook;
    assert.ok(resolveHook);
    const item = itemWithDetail(':: ErrorItem t\n');
    const next = () => Promise.resolve(item);
    const result = await resolveHook(item, {}, next);
    assert.strictEqual(result.detail, ':: ErrorItem t');
  });

  test('resolve middleware keeps single-line details unchanged', async () => {
    const resolveHook = DocsBrowser.completionResolveMiddlewareHook;
    assert.ok(resolveHook);
    const item = itemWithDetail(':: Int -> Int');
    const next = () => Promise.resolve(item);
    const result = await resolveHook(item, {}, next);
    assert.strictEqual(result.detail, ':: Int -> Int');
  });
});
