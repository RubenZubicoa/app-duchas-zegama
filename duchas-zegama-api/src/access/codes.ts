import { randomInt } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { config } from '../config.js'

export class CodeReadError extends Error {
  constructor(message = 'No se ha podido leer el listado de códigos.') {
    super(message)
    this.name = 'CodeReadError'
  }
}

type AccessRow = {
  codigo: string
  usado: boolean
}

type AccessFile = {
  codes: AccessRow[]
}

let chain: Promise<void> = Promise.resolve()

function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const run = chain.then(work, work)
  chain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

function assertCodeFile() {
  const extension = extname(config.accessDbPath).toLowerCase()
  if (extension === '.accdb' || extension === '.mdb') {
    throw new CodeReadError(
      'La base Access todavía no está conectada. El listado de códigos debe ser el JSON del proyecto.',
    )
  }
}

function parseFile(raw: string): AccessFile {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new CodeReadError('El listado de códigos no es un JSON válido.')
  }

  if (typeof parsed !== 'object' || parsed === null || !('codes' in parsed) || !Array.isArray(parsed.codes)) {
    throw new CodeReadError('El listado de códigos no tiene la tabla codes.')
  }

  const codes: AccessRow[] = parsed.codes.map((row) => {
    if (typeof row !== 'object' || row === null || !('codigo' in row) || !('usado' in row)) {
      throw new CodeReadError('Hay una fila de códigos sin codigo o usado.')
    }
    const codigo = row.codigo
    const usado = row.usado
    if (typeof codigo !== 'string' || !codigo.trim() || typeof usado !== 'boolean') {
      throw new CodeReadError('Hay una fila de códigos con un formato no válido.')
    }
    return { codigo: codigo.trim(), usado }
  })

  return { codes }
}

async function readAccess(): Promise<AccessFile> {
  assertCodeFile()
  try {
    const raw = await readFile(config.accessDbPath, 'utf8')
    return parseFile(raw)
  } catch (error) {
    if (error instanceof CodeReadError) throw error
    throw new CodeReadError('No se encuentra el listado de códigos.')
  }
}

function unusedCode(file: AccessFile) {
  const used = new Set(file.codes.map((row) => row.codigo))
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const code = String(randomInt(0, 10000)).padStart(4, '0')
    if (!used.has(code)) return code
  }
  for (let value = 0; value < 10000; value += 1) {
    const code = String(value).padStart(4, '0')
    if (!used.has(code)) return code
  }
  throw new CodeReadError('No se ha podido preparar un código de entrada.')
}

export function withCodeLock<T>(work: () => Promise<T>): Promise<T> {
  return exclusive(work)
}

export async function allocateCode(): Promise<string> {
  const file = await readAccess()
  const row = file.codes.find((item) => !item.usado)
  if (row) {
    row.usado = true
    await writeFile(config.accessDbPath, `${JSON.stringify(file, null, 2)}\n`, 'utf8')
    return row.codigo
  }

  const code = unusedCode(file)
  file.codes.push({ codigo: code, usado: true })
  await writeFile(config.accessDbPath, `${JSON.stringify(file, null, 2)}\n`, 'utf8')
  return code
}
