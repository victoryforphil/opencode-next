"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

interface Model {
  id: string
  name?: string
}

interface Provider {
  id: string
  name: string
  models: Model[]
}

export function useProviders() {
  const client = getOpencodeClient()

  const { data, error, isLoading } = useSWR(
    "providers",
    async () => {
      const response = await client.config.providers()
      const result = response.data as unknown
      
      // Handle the response which has { providers: [...], default: {...} }
      // where providers have models as an object { modelId: ModelInfo }
      if (result && typeof result === 'object' && 'providers' in result) {
        const providersData = (result as { providers: Array<{ id: string; name: string; models: Record<string, { id?: string; name?: string }> }> }).providers
        
        return providersData.map((p) => ({
          id: p.id,
          name: p.name,
          models: Object.entries(p.models || {}).map(([key, value]) => ({
            id: value.id || key,
            name: value.name || key,
          })),
        }))
      }
      
      return []
    },
    {
      revalidateOnFocus: false,
    }
  )

  return {
    providers: (data || []) as Provider[],
    isLoading,
    error,
  }
}
