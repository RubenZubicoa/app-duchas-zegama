type Fields = Record<string, unknown>

function write(level: 'INFO' | 'WARN' | 'ERROR', message: string, fields?: Fields) {
  const extra = fields && Object.keys(fields).length > 0 ? ` ${JSON.stringify(fields)}` : ''
  const line = `${new Date().toISOString()} ${level} ${message}${extra}`
  if (level === 'ERROR') console.error(line)
  else if (level === 'WARN') console.warn(line)
  else console.log(line)
}

export const logger = {
  info(message: string, fields?: Fields) {
    write('INFO', message, fields)
  },
  warn(message: string, fields?: Fields) {
    write('WARN', message, fields)
  },
  error(message: string, fields?: Fields) {
    write('ERROR', message, fields)
  },
}

export function errorFields(error: unknown): Fields {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack }
  }
  return { message: String(error) }
}
