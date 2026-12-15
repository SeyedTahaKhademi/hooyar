const { Client } = require('@modelcontextprotocol/sdk/client/index.js')
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js')
const { randomUUID } = require('node:crypto')

function endpoint(value) {
  const url = new URL(value)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (url.username || url.password || url.search || url.hash ||
      !(url.protocol === 'https:' || (local && url.protocol === 'http:'))) {
    throw Error('نشانی باید HTTPS یا محلی و بدون اطلاعات ورود یا پارامتر باشد.')
  }
  return url
}

function createMcp(approve) {
  let session
  async function disconnect() {
    const old = session
    session = undefined
    if (old) await old.client.close()
  }
  async function connect(address, token) {
    const url = endpoint(address)
    const transport = new StreamableHTTPClientTransport(url, {
      requestInit: { redirect: 'error', headers: token ? { Authorization: 'Bearer ' + token } : {} },
      fetch: (input, init) => fetch(input, { ...init, redirect: 'error' })
    })
    const client = new Client({ name: 'Hooyar', version: '1.2.0' })
    try {
      await client.connect(transport, { timeout: 15000 })
      const tools = []
      let cursor
      for (let page = 0; page < 10; page++) {
        const result = await client.listTools({ cursor }, { timeout: 15000 })
        tools.push(...result.tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })))
        cursor = result.nextCursor
        if (!cursor) break
        if (page === 9) throw Error('فهرست ابزارها بیش از ۱۰ صفحه است.')
      }
      if (JSON.stringify(tools).length > 100000) throw Error('فهرست ابزارها برای مدل بسیار بزرگ است.')
      await disconnect()
      const info = { id: randomUUID(), tools, url: url.href }
      session = { client, info }
      return info
    } catch (error) {
      await client.close().catch(() => {})
      throw error
    }
  }
  async function call(id, name, args) {
    const current = session
    if (!current || current.info.id !== id || !current.info.tools.some(t => t.name === name))
      throw Error('اتصال یا ابزار معتبر نیست. درخواست جدیدی بفرستید.')
    if (!args || typeof args !== 'object' || Array.isArray(args)) throw Error('ورودی نامعتبر')
    if (!await approve(current.info.url, name, args) || current !== session) throw Error('اجرا لغو شد.')
    const result = await current.client.callTool({ name, arguments: args }, undefined, { timeout: 60000 })
    const output = JSON.stringify(result.structuredContent ?? result.content).slice(0, 24000)
    if (result.isError) throw Error(output)
    return output
  }
  return { connect, disconnect, call }
}
module.exports = { createMcp, endpoint }
