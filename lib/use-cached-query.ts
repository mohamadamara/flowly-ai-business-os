'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Lightweight stale-while-revalidate cache for client-side page data.
 *
 * - Cache lives in a module-level Map: it survives client-side navigation
 *   (so revisiting a page is instant, no spinner) but clears on a full reload
 *   (so a hard refresh always fetches fresh data).
 * - `setData` has the SAME signature as React's `useState` setter (a value or
 *   an updater fn) and writes through to the cache — so existing optimistic
 *   mutation calls (`setX(prev => ...)`) keep working and stay cache-consistent.
 * - On mount it shows cached data immediately (if any) and revalidates in the
 *   background; on a cache miss it shows `loading` until the first fetch lands.
 */
const cache = new Map<string, unknown>()

type Updater<T> = T | ((prev: T) => T)

export function clearQueryCache() {
  cache.clear()
}

export function useCachedQuery<T>(key: string, fetcher: () => Promise<T>, initial: T) {
  const hasCache = cache.has(key)
  const [data, setDataState] = useState<T>(hasCache ? (cache.get(key) as T) : initial)
  const [loading, setLoading] = useState<boolean>(!hasCache)

  // Keep the latest fetcher without making it a hook dependency (it closes over
  // fresh values each render, but we only want to re-run when `key` changes).
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const setData = useCallback(
    (next: Updater<T>) => {
      setDataState((prev) => {
        const value = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
        cache.set(key, value)
        return value
      })
    },
    [key]
  )

  useEffect(() => {
    let alive = true
    if (cache.has(key)) {
      setDataState(cache.get(key) as T)
      setLoading(false)
    } else {
      setLoading(true)
    }
    fetcherRef.current()
      .then((fresh) => {
        if (!alive) return
        cache.set(key, fresh)
        setDataState(fresh)
        setLoading(false)
      })
      .catch(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [key])

  const refetch = useCallback(async () => {
    const fresh = await fetcherRef.current()
    cache.set(key, fresh)
    setDataState(fresh)
    return fresh
  }, [key])

  // `mutate` is an alias of `setData` for readability at call sites.
  return { data, setData, mutate: setData, loading, refetch }
}
