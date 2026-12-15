import { readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { config } from '../config.js'

export class AccessReadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AccessReadError'
  }
}

export type EntryCode = {
  code: string
  used: boolean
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

function assertSimulationPath() {
  const extension = extname(config.accessDbPath).toLowerCase()
  if (extension === '.accdb' || extension === '.mdb') {
    throw new AccessReadError(
      'La base Access real todavía no está conectada. ACCESS_DB_PATH debe apuntar al JSON de simulación.',
    )
  }
}

function parseFile(raw: string): AccessFile {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new AccessReadError('La base de códigos simulada no es un JSON válido.')
  }

  if (typeof parsed !== 'object' || parsed === null || !('codes' in parsed) || !Array.isArray(parsed.codes)) {
    throw new AccessReadError('La base de códigos simulada no tiene la tabla codes.')
  }

  const codes: AccessRow[] = parsed.codes.map((row) => {
    if (typeof row !== 'object' || row === null || !('codigo' in row) || !('usado' in row)) {
      throw new AccessReadError('Hay una fila de códigos sin codigo o usado.')
    }
    const codigo = row.codigo
    const usado = row.usado
    if (typeof codigo !== 'string' || !codigo.trim() || typeof usado !== 'boolean') {
      throw new AccessReadError('Hay una fila de códigos con un formato no válido.')
    }
    return { codigo: codigo.trim(), usado }
  })

  return { codes }
}

async function readAccess(): Promise<AccessFile> {
  assertSimulationPath()
  try {
    const raw = await readFile(config.accessDbPath, 'utf8')
    return parseFile(raw)
  } catch (error) {
    if (error instanceof AccessReadError) throw error
    throw new AccessReadError('No se encuentra la base de códigos en ACCESS_DB_PATH.')
  }
}

function toEntryCode(row: AccessRow): EntryCode {
  return { code: row.codigo, used: row.usado }
}

export function listCodes(): Promise<EntryCode[]> {
  return exclusive(async () => {
    const file = await readAccess()
    return file.codes.map(toEntryCode)
  })
}

export function takeNextCode(): Promise<string | null> {
  return exclusive(async () => {
    const file = await readAccess()
    const row = file.codes.find((item) => !item.usado)
    if (!row) return null
    row.usado = true
    await writeFile(config.accessDbPath, `${JSON.stringify(file, null, 2)}\n`, 'utf8')
    return row.codigo
  })
}
