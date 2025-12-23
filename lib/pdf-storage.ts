import { openDB, type DBSchema, type IDBPDatabase } from "idb"

interface SignedPDFDB extends DBSchema {
  "signed-pdfs": {
    key: string
    value: {
      id: string
      name: string
      data: Blob
      timestamp: number
    }
  }
}

const DB_NAME = "pdf-signature-db"
const STORE_NAME = "signed-pdfs"

let dbPromise: Promise<IDBPDatabase<SignedPDFDB>> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<SignedPDFDB>(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" })
        }
      },
    })
  }
  return dbPromise
}

export async function savePDF(name: string, data: Blob): Promise<string> {
  const db = await getDB()
  const id = `pdf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  await db.put(STORE_NAME, {
    id,
    name,
    data,
    timestamp: Date.now(),
  })

  return id
}

export async function getPDF(id: string) {
  const db = await getDB()
  return await db.get(STORE_NAME, id)
}

export async function getAllPDFs() {
  const db = await getDB()
  return await db.getAll(STORE_NAME)
}

export async function deletePDF(id: string) {
  const db = await getDB()
  await db.delete(STORE_NAME, id)
}
