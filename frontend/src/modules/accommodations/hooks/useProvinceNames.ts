import { useMemo } from "react"

import { argentinaProvinces } from "../constants/argentina-provinces"

const provinceNames = argentinaProvinces
  .map(({ nombre }) => nombre)
  .sort((a, b) => a.localeCompare(b, "es-AR"))

export function useProvinceNames() {
  return useMemo(
    () => ({
      provinces: argentinaProvinces,
      provinceNames,
      loading: false,
      error: false,
    }),
    [],
  )
}
