import type { Person } from "../types/entry.types"

export async function request<T>(url: string, options: RequestInit = {}): Promise<T>{
  const res = await fetch(url, {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  })
  if (!res.ok) {
    const message = await res.text().catch(() => "")
    throw new Error(message || `Request Failed (${res.status})`)
  }

  return res.json() as Promise<T>
}

export function fetchPeople(){
  return request<Person[]>("/api/people")
}

export function createPerson(name: string){
  return request<Person>("/api/people", {
    method: "POST",
    body: JSON.stringify({name})
  })
}

export function archivePerson(id: string){
  return request<Person>(`/api/people/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ archived: true })
  })
}
