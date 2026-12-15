const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const { endpoint, createMcp } = require('../electron/mcp')
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { StreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/streamableHttp.js')
const { z } = require('zod')

test('remote servers require TLS, no embedded credentials', () => {
  for (const url of ['http://example.org','file:///tmp/x','https://a:b@example.org','https://host/?token=a'])
    assert.throws(() => endpoint(url))
  assert.equal(endpoint('http://127.0.0.1:3000/mcp').pathname, '/mcp')
})

test('discover and invoke via Streamable HTTP, require approval and current session', async t => {
  let allow = false, calls = 0
  const httpServer = http.createServer(async (req, res) => {
    if (req.method !== 'POST') { res.writeHead(405).end(); return }
    assert.equal(req.headers.authorization, 'Bearer demo')
    const server = new McpServer({ name: 'test', version: '1' })
    server.registerTool('echo', { inputSchema: { text: z.string() } }, ({ text }) => {
      calls++
      return { content: [{ type: 'text', text }] }
    })
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
    res.on('close', () => server.close())
    await server.connect(transport)
    await transport.handleRequest(req, res)
  })
  const client = createMcp(() => allow)
  t.after(async () => { await client.disconnect(); httpServer.closeAllConnections(); httpServer.close() })
  await new Promise(resolve => httpServer.listen(0, '127.0.0.1', resolve))
  const { id, tools } = await client.connect('http://127.0.0.1:' + httpServer.address().port + '/mcp', 'demo')
  assert.equal(tools[0].name, 'echo')
  await assert.rejects(client.call(id, 'echo', { text: 'denied' }))
  allow = true
  await assert.rejects(client.call(id, 'other', {}))
  assert.match(await client.call(id, 'echo', { text: 'سلام' }), /سلام/)
  await client.disconnect()
  await assert.rejects(client.call(id, 'echo', { text: 'stale' }))
  assert.equal(calls, 1)
})

const ts = require('typescript')
function loadService(name, imports = {}) {
  const output = {}
  const source = require('fs').readFileSync('src/services/' + name + '.ts', 'utf8')
  const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 })
  new Function('exports', 'require', js)(output, key => imports[key])
  return output
}
test('team runs independently and keeps the successful review', async () => {
  const { consultTeam } = loadService('team')
  const tasks = []
  const notes = []
  const done = consultTeam({}, [], null, (_, text) => notes.push(text),
    () => new Promise((resolve, reject) => tasks.push({ resolve, reject })))
  assert.equal(tasks.length, 2)
  tasks[0].reject(Error('offline'))
  tasks[1].resolve({ text: 'review' })
  assert.match(await done, /review/)
  assert.equal(notes.length, 2)
})
test('Paasta discovery, chat and MCP parsing', async () => {
  const { DEFAULT_PROVIDERS, verifyApiKey } = loadService('aiProviders')
  const { runAgentStep } = loadService('agentEngine')
  const provider = { ...DEFAULT_PROVIDERS.paasta, apiKey: 'demo', selectedModel: 'test' }
  global.window = { hooyarNative: { aiRequest: async req => {
    assert.equal(req.headers.Authorization, 'Bearer demo')
    const get = req.method === 'GET'
    assert.equal(req.url, 'https://console.paasta.cloud/api/ai/v1/' + (get ? 'models' : 'chat/completions'))
    const content = 'سلام\n```json\n{"tool":"mcp_call","args":{"name":"echo","arguments":{"text":"hi"}}}\n```'
    return { ok: true, text: JSON.stringify(get ? {data:[{id:'test'}]} : {choices:[{message:{content}}]}) }
  } } }
  assert.equal((await verifyApiKey(provider)).models[0].id, 'test')
  assert.equal((await runAgentStep(provider, [], null)).toolCalls[0].args.name, 'echo')
})

test('chain hands each result to later members and respects assigned models', async () => {
  const { makeTeam, consultTeam } = loadService('team')
  const team = makeTeam('paasta', 1)
  team.members[1].model = 'writer'
  const prompts = [], models = [], states = {}
  const result = await consultTeam({id:'paasta',selectedModel:'main'}, [], null, () => {},
    async (p, context, path, prompt) => {
      prompts.push(prompt)
      models.push(p.selectedModel)
      return {text:'draft-'+prompts.length}
    }, team, (id,state) => states[id] = state)
  assert.deepEqual(models,['main','writer','main'])
  assert.match(prompts[1],/draft-1/)
  assert.match(prompts[2],/draft-2/)
  assert.match(result,/draft-3/)
  assert.deepEqual(Object.values(states),['done','done','done'])
})

test('reviewer waits for both peers and provider changes use the active model', async () => {
  const { makeTeam, consultTeam } = loadService('team')
  const team = makeTeam('paasta',2)
  team.members[0].model = 'other-provider-model'
  const prompts = []
  await consultTeam({id:'ollama',selectedModel:'local'},[],null,()=>{},
    async (p,c,w,prompt) => {
      assert.equal(p.selectedModel,'local')
      prompts.push(prompt)
      return {text:'memo-'+prompts.length}
    },team)
  assert.doesNotMatch(prompts[1],/memo-1/)
  assert.match(prompts[2],/memo-1/)
  assert.match(prompts[2],/memo-2/)
})

test('Paasta free link and desktop browser action use the same fixed address',async () => {
  const url = 'https://paasta.cloud/ai-api/free'
  const { paasta } = loadService('aiProviders').DEFAULT_PROVIDERS
  assert.equal(paasta.website,url)
  assert.equal(paasta.isFreeTierAvailable,true)
  const fs = require('fs')
  assert.ok(fs.readFileSync('electron/main.js','utf8').includes("shell.openExternal('" + url + "')"))
})
