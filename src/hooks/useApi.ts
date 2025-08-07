import { useState, useCallback } from "react"

type ApiStatus = "idle" | "loading" | "success" | "error"

interface ApiState<T> {
  data: T | null
  status: ApiStatus
  error: string | null
}

export function useApi<T, P extends unknown[]>(
  apiCall: (...args: P) => Promise<T>
) {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    status: "idle",
    error: null,
  })

  const execute = useCallback(
    async (...args: P) => {
      setState({ data: null, status: "loading", error: null })
      try {
        const result = await apiCall(...args)
        setState({ data: result, status: "success", error: null })
        return result
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred"
        setState({ data: null, status: "error", error: errorMessage })
        throw err
      }
    },
    [apiCall]
  )

  return { ...state, execute }
}