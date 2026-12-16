import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  fetchGatewayModels,
  isAbortError,
  isLiveModelSource,
  normalizeModelIds,
  PUBLIC_MODELS_PATH,
  parseCatalogEntries,
  resolveModelCatalog,
} from '../bin/models.js';

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function catalogResponse(ids) {
  return jsonResponse({
    object: 'list',
    data: ids.map((id) => ({ id, object: 'model' })),
  });
}

function canonicalResponse(models) {
  return jsonResponse({
    object: 'list',
    data: models.map((model) => ({
      schema_version: '1',
      id: model.id,
      object: 'model',
      created: 0,
      owned_by: 'pisetu',
      name: model.id,
      ...model,
    })),
  });
}

test('normalizeModelIds reorders a present selected model and removes invalid duplicates', () => {
  assert.deepEqual(
    normalizeModelIds(
      ['pisetu/two', 'pisetu/one', 'bad model', '', 'pisetu/two'],
      'pisetu/one',
    ),
    ['pisetu/one', 'pisetu/two'],
  );
});

test('normalizeModelIds keeps gateway order when no selected model is set', () => {
  assert.deepEqual(
    normalizeModelIds(['pisetu/glm-5.3', 'pisetu/glm-5.2'], ''),
    ['pisetu/glm-5.3', 'pisetu/glm-5.2'],
  );
});

test('normalizeModelIds does not invent a selected model absent from the live catalog', () => {
  assert.deepEqual(normalizeModelIds(['pisetu/live'], 'pisetu/removed'), [
    'pisetu/live',
  ]);
});

test('isLiveModelSource treats the catalog and public listings as live', () => {
  assert.equal(isLiveModelSource('catalog'), true);
  assert.equal(isLiveModelSource('public'), true);
  assert.equal(isLiveModelSource('packaged'), false);
  assert.equal(isLiveModelSource('gateway'), false);
});

test('fetchGatewayModels sends the key to the catalog endpoint', async () => {
  let request;
  const models = await fetchGatewayModels({
    baseUrl: 'https://gateway.example/',
    apiKey: 'sk-test',
    path: PUBLIC_MODELS_PATH,
    fetchImpl: async (url, options) => {
      request = { url, options };
      return catalogResponse(['pisetu/one', 'pisetu/two']);
    },
  });

  assert.deepEqual(models, ['pisetu/one', 'pisetu/two']);
  assert.equal(request.url, 'https://gateway.example/v1/models');
  assert.equal(request.options.method, 'GET');
  assert.equal(request.options.headers.Authorization, 'Bearer sk-test');
  assert.equal(request.options.headers['Cache-Control'], 'no-cache, no-store');
  assert.equal(request.options.cache, 'no-store');
  assert.ok(request.options.signal instanceof AbortSignal);
});

test('fetchGatewayModels omits Authorization on the public catalog', async () => {
  let request;
  const models = await fetchGatewayModels({
    baseUrl: 'https://gateway.example/',
    path: PUBLIC_MODELS_PATH,
    fetchImpl: async (url, options) => {
      request = { url, options };
      return catalogResponse(['pisetu/public']);
    },
  });

  assert.deepEqual(models, ['pisetu/public']);
  assert.equal(request.url, 'https://gateway.example/v1/models');
  assert.equal(request.options.headers.Authorization, undefined);
});

test('resolveModelCatalog prefers the canonical catalog and preserves the selected model first', async () => {
  const urls = [];
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/two',
    fetchImpl: async (url) => {
      urls.push(url);
      return canonicalResponse([
        { id: 'pisetu/one' },
        {
          id: 'pisetu/two',
          lifecycle: { status: 'active' },
          limits: { context_length: 200000, max_output_tokens: 32000 },
        },
      ]);
    },
  });

  assert.equal(result.source, 'catalog');
  assert.equal(result.error, null);
  assert.deepEqual(result.models, ['pisetu/two', 'pisetu/one']);
  assert.deepEqual(urls, ['https://gateway.example/v1/models']);
  assert.equal(result.entries.length, 2);
  assert.deepEqual(result.entries[1].lifecycle, { status: 'active' });
  assert.deepEqual(result.entries[1].limits, {
    context_length: 200000,
    max_output_tokens: 32000,
  });
});

test('resolveModelCatalog drops deprecated and retired models from the defaults but keeps them invocable', async () => {
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/old',
    fetchImpl: async () =>
      canonicalResponse([
        { id: 'pisetu/current' },
        {
          id: 'pisetu/old',
          lifecycle: {
            status: 'deprecated',
            deprecation_date: '2026-11-05',
            replacement: 'pisetu/current',
          },
        },
        { id: 'pisetu/gone', lifecycle: { status: 'retired' } },
      ]),
  });

  assert.equal(result.source, 'catalog');
  assert.deepEqual(result.models, [
    'pisetu/old',
    'pisetu/current',
    'pisetu/gone',
  ]);
  assert.deepEqual(result.defaultModels, ['pisetu/current']);
});

test('resolveModelCatalog keeps the full list as defaults when every model is deprecated', async () => {
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    fetchImpl: async () =>
      canonicalResponse([
        {
          id: 'pisetu/old',
          lifecycle: { status: 'deprecated' },
        },
      ]),
  });

  assert.deepEqual(result.defaultModels, ['pisetu/old']);
});

test('resolveModelCatalog uses a minimal list from an older gateway without a second request', async () => {
  const urls = [];
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/two',
    fetchImpl: async (url) => {
      urls.push(url);
      return catalogResponse(['pisetu/one', 'pisetu/two']);
    },
  });

  assert.equal(result.source, 'public');
  assert.equal(result.error, null);
  assert.deepEqual(result.models, ['pisetu/two', 'pisetu/one']);
  assert.deepEqual(urls, ['https://gateway.example/v1/models']);
});

test('resolveModelCatalog treats a successful live listing as authoritative', async () => {
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/removed',
    fallbackModels: ['pisetu/removed'],
    fetchImpl: async () => catalogResponse(['pisetu/live']),
  });

  assert.equal(result.source, 'public');
  assert.deepEqual(result.models, ['pisetu/live']);
});

test('resolveModelCatalog falls back to packaged models when every live listing is empty', async () => {
  const urls = [];
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/custom',
    fallbackModels: ['pisetu/default'],
    fetchImpl: async (url) => {
      urls.push(url);
      return catalogResponse([]);
    },
  });

  assert.equal(result.source, 'packaged');
  assert.match(result.error.message, /no usable model IDs/);
  assert.deepEqual(result.models, ['pisetu/custom', 'pisetu/default']);
  assert.deepEqual(urls, [
    'https://gateway.example/v1/models',
    'https://gateway.example/v1/models',
  ]);
});

test('resolveModelCatalog falls back to the public catalog without auth when the key-scoped catalog fails', async () => {
  const requests = [];
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/two',
    fallbackModels: ['pisetu/default'],
    fetchImpl: async (url, options) => {
      requests.push({ url, authorization: options.headers.Authorization });
      if (options.headers.Authorization) {
        return { ok: false, status: 503, json: async () => ({}) };
      }
      return catalogResponse(['pisetu/one', 'pisetu/two']);
    },
  });

  assert.equal(result.source, 'public');
  assert.equal(result.error, null);
  assert.deepEqual(result.models, ['pisetu/two', 'pisetu/one']);
  assert.deepEqual(requests, [
    {
      url: 'https://gateway.example/v1/models',
      authorization: 'Bearer sk-test',
    },
    { url: 'https://gateway.example/v1/models', authorization: undefined },
  ]);
});

test('resolveModelCatalog uses the public catalog without auth when no key is present', async () => {
  const requests = [];
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    selectedModel: 'pisetu/one',
    fallbackModels: ['pisetu/default'],
    fetchImpl: async (url, options) => {
      requests.push({ url, authorization: options.headers.Authorization });
      return catalogResponse(['pisetu/one', 'pisetu/two']);
    },
  });

  assert.equal(result.source, 'public');
  assert.equal(result.error, null);
  assert.deepEqual(result.models, ['pisetu/one', 'pisetu/two']);
  assert.deepEqual(requests, [
    { url: 'https://gateway.example/v1/models', authorization: undefined },
  ]);
});

test('resolveModelCatalog falls back to packaged models when both live endpoints fail', async () => {
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    selectedModel: 'pisetu/custom',
    fallbackModels: ['pisetu/default', 'pisetu/backup'],
    fetchImpl: async () => ({ ok: false, status: 503 }),
  });

  assert.equal(result.source, 'packaged');
  assert.match(result.error.message, /HTTP 503/);
  assert.deepEqual(result.models, [
    'pisetu/custom',
    'pisetu/default',
    'pisetu/backup',
  ]);
});

test('resolveModelCatalog treats an empty public catalog as a packaged fallback', async () => {
  const result = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    selectedModel: 'pisetu/custom',
    fallbackModels: ['pisetu/default'],
    fetchImpl: async () => catalogResponse([]),
  });

  assert.equal(result.source, 'packaged');
  assert.match(result.error.message, /no usable model IDs/);
  assert.deepEqual(result.models, ['pisetu/custom', 'pisetu/default']);
});

test('resolveModelCatalog does not fall back when the caller aborts', async () => {
  const controller = new AbortController();
  const pending = resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'sk-test',
    fallbackModels: ['pisetu/default'],
    signal: controller.signal,
    fetchImpl: () => new Promise(() => {}),
  });
  controller.abort();
  await assert.rejects(pending, (error) => isAbortError(error));
});

test('fetchGatewayModels times out while reading a stalled response body', async () => {
  const keepAlive = setInterval(() => {}, 1000);
  try {
    await assert.rejects(
      fetchGatewayModels({
        baseUrl: 'https://gateway.example',
        timeoutMs: 25,
        fetchImpl: async () => ({
          ok: true,
          json: () => new Promise(() => {}),
        }),
      }),
      /Model discovery timed out after 25ms/,
    );
  } finally {
    clearInterval(keepAlive);
  }
});

test('fetchGatewayModels cancels while reading a stalled response body', async () => {
  const controller = new AbortController();
  const keepAlive = setInterval(() => {}, 1000);
  try {
    const pending = fetchGatewayModels({
      baseUrl: 'https://gateway.example',
      signal: controller.signal,
      fetchImpl: async () => ({
        ok: true,
        json: () => {
          controller.abort();
          return new Promise(() => {});
        },
      }),
    });
    await assert.rejects(pending, (error) => isAbortError(error));
  } finally {
    clearInterval(keepAlive);
  }
});

test('a pinned catalog wins over discovery and is never fetched', async () => {
  const catalog = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'key',
    selectedModel: 'pisetu/b',
    pinnedModels: 'pisetu/a\npisetu/b\n',
    fetchImpl: async () => {
      throw new Error('a pinned catalog must not fetch');
    },
  });
  assert.equal(catalog.source, 'pinned');
  assert.equal(catalog.error, null);
  assert.deepEqual(catalog.models, ['pisetu/b', 'pisetu/a']);
  assert.equal(isLiveModelSource(catalog.source), false);
});

test('a pinned catalog keeps the metadata inherited from the parent launch', async () => {
  // A pisetu launched inside a pisetu-launched agent inherits both
  // PISETU_MODELS and PISETU_MODEL_METADATA; pinning fixes the ids, not
  // their limits and modalities.
  const previous = process.env.PISETU_MODEL_METADATA;
  process.env.PISETU_MODEL_METADATA = JSON.stringify([
    {
      id: 'pisetu/a',
      limits: { context_length: 100, max_output_tokens: 5 },
      modalities: { input: ['text', 'image'], output: ['text'] },
    },
  ]);
  try {
    const catalog = await resolveModelCatalog({
      baseUrl: 'https://gateway.example',
      apiKey: 'key',
      selectedModel: 'pisetu/a',
      pinnedModels: 'pisetu/a\npisetu/b\n',
      fetchImpl: async () => {
        throw new Error('a pinned catalog must not fetch');
      },
    });
    assert.equal(catalog.source, 'pinned');
    assert.equal(catalog.entries.length, 1);
    assert.equal(catalog.entries[0].id, 'pisetu/a');
    assert.deepEqual(catalog.entries[0].modalities, {
      input: ['text', 'image'],
      output: ['text'],
    });
  } finally {
    if (previous === undefined) delete process.env.PISETU_MODEL_METADATA;
    else process.env.PISETU_MODEL_METADATA = previous;
  }
});

test('a blank pinned catalog still discovers', async () => {
  const catalog = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'key',
    pinnedModels: '  \n',
    fetchImpl: async () => canonicalResponse([{ id: 'pisetu/live' }]),
  });
  assert.equal(catalog.source, 'catalog');
  assert.deepEqual(catalog.models, ['pisetu/live']);
});

test('parseCatalogEntries keeps only well-formed ids and carries optional fields', () => {
  const entries = parseCatalogEntries([
    null,
    'not-an-object',
    { id: 'pisetu/one' },
    { id: 'bad model' },
    {
      id: 'pisetu/two',
      lifecycle: { status: 'deprecated' },
      capabilities: { tools: true },
    },
  ]);
  assert.deepEqual(entries, [
    {
      id: 'pisetu/one',
      lifecycle: null,
      limits: null,
      modalities: null,
      capabilities: null,
    },
    {
      id: 'pisetu/two',
      lifecycle: { status: 'deprecated' },
      limits: null,
      modalities: null,
      capabilities: { tools: true },
    },
  ]);
});

test('the live default skips audio and embedding models but keeps them listed', async () => {
  const ids = ['whisper-large-v3', 'org/tts-1', 'text-embedding-3', 'chat-a'];
  const catalog = await resolveModelCatalog({
    baseUrl: 'https://gateway.example',
    apiKey: 'key',
    fetchImpl: async () =>
      new Response(JSON.stringify({ data: ids.map((id) => ({ id })) })),
  });
  assert.deepEqual(catalog.models, ids);
  assert.deepEqual(catalog.defaultModels, ['chat-a']);
});
