import path from 'node:path'

// Server code: everything under src/server, plus src/env.ts (it holds secrets).
// Those files also import 'server-only', so a client import of any of them,
// direct or through another file, already fails the build. This rule names the
// direct import in the editor, before a build runs.
const srcDir = path.resolve(import.meta.dirname, '..', 'src')
const serverDir = path.join(srcDir, 'server')
const envFile = path.join(srcDir, 'env')

function resolveSource(filename, source) {
  if (source.startsWith('@/')) return path.join(srcDir, source.slice(2))
  if (source.startsWith('.'))
    return path.resolve(path.dirname(filename), source)
  return null // a package, not a file in this repo
}

function isServerPath(resolved) {
  const withoutExt = resolved.replace(/\.(ts|tsx|js|jsx|mjs)$/, '')
  return (
    withoutExt === serverDir ||
    withoutExt.startsWith(serverDir + path.sep) ||
    withoutExt === envFile
  )
}

function isClientModule(program) {
  // 'use client' only counts in the directive prologue at the top of the file
  for (const statement of program.body) {
    if (statement.type !== 'ExpressionStatement' || !statement.directive) break
    if (statement.directive === 'use client') return true
  }
  return false
}

/** @type {import('eslint').Rule.RuleModule} */
export const noServerInClient = {
  meta: {
    type: 'problem',
    docs: {
      description: "Stop 'use client' files from importing server code",
    },
    messages: {
      serverImport:
        "'{{source}}' is server code, and this is a 'use client' file. Pass the data in as props from a Server Component instead.",
    },
    schema: [],
  },
  create(context) {
    if (!isClientModule(context.sourceCode.ast)) return {}

    function check(node, sourceNode) {
      if (
        sourceNode?.type !== 'Literal' ||
        typeof sourceNode.value !== 'string'
      )
        return
      const resolved = resolveSource(context.filename, sourceNode.value)
      if (resolved && isServerPath(resolved)) {
        context.report({
          node,
          messageId: 'serverImport',
          data: { source: sourceNode.value },
        })
      }
    }

    // Type-only imports are erased before the code runs, so they're allowed
    const typeOnly = (node) =>
      node.importKind === 'type' ||
      node.exportKind === 'type' ||
      (node.specifiers?.length > 0 &&
        node.specifiers.every(
          (s) => s.importKind === 'type' || s.exportKind === 'type',
        ))

    return {
      ImportDeclaration(node) {
        if (!typeOnly(node)) check(node, node.source)
      },
      ExportNamedDeclaration(node) {
        if (node.source && !typeOnly(node)) check(node, node.source)
      },
      ExportAllDeclaration(node) {
        if (node.exportKind !== 'type') check(node, node.source)
      },
      ImportExpression(node) {
        check(node, node.source)
      },
    }
  },
}
