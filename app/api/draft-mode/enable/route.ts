import {createClient} from 'next-sanity'
import {defineEnableDraftMode} from 'next-sanity/draft-mode'
import {apiVersion, dataset, projectId} from '@/sanity/env'

const token = process.env.SANITY_API_READ_TOKEN
const client = createClient({projectId, dataset, apiVersion, token: token || '', useCdn: false})
export const GET = token
  ? defineEnableDraftMode({client}).GET
  : async () => Response.json({error: 'Draft preview is not configured'}, {status: 503})
