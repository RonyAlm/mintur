import axios from "axios"

export interface GeorefLocality {
  id: string
  nombre: string
}

const georefClient = axios.create({
  baseURL: "https://apis.datos.gob.ar/georef/api",
})

export const georefApi = {
  /**
   * Returns the localities belonging to an Argentine province, optionally
   * filtered by name. Uses a small page size so callers search on demand
   * instead of downloading the full catalogue (which trips Georef rate limits).
   */
  async listLocalities(
    provinceId: string,
    options: { nombre?: string; max?: number } = {},
  ): Promise<GeorefLocality[]> {
    const { nombre, max = 20 } = options
    const { data } = await georefClient.get<{ localidades: GeorefLocality[] }>("/localidades", {
      params: {
        provincia: provinceId,
        ...(nombre ? { nombre } : {}),
        campos: "id,nombre",
        orden: "nombre",
        max,
      },
    })
    return data.localidades
  },
}
