// Development helper: initialising Payload in development pushes the schema.
import { getPayload } from 'payload'
import config from '../src/payload.config'

await getPayload({ config })
console.log('schema in sync')
process.exit(0)
