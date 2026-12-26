// SPDX-License-Identifier: MPL-2.0
const store = new Map([['k40.lang','en']])
export const memory = {
  getItem(key:string) { return store.get(key) ?? null },
  setItem(key:string,value:string) { store.set(key,value) }
}
