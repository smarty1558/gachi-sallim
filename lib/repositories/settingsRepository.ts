import type { CreateHouseSettingsInput, SettingsRepository, UpdateHouseSettingsInput } from "./types";
import type { SupabaseRestClient } from "./supabaseClient";
import { createSupabaseRestClient } from "./supabaseClient";
import { fromHouseSettings, removeUndefined, toHouseSettings, type HouseSettingsRow } from "./supabaseMappers";

const settingsColumns = "*,houses(name)";

export function createSettingsRepository(client?: SupabaseRestClient): SettingsRepository {
  const getClient = () => client ?? createSupabaseRestClient();

  async function getRow() {
    const activeClient = getClient();
    const rows = await activeClient.select<HouseSettingsRow>("house_settings", {
      columns: settingsColumns,
      query: { house_id: `eq.${activeClient.houseId}`, limit: "1" }
    });
    return rows[0] ?? null;
  }

  return {
    async list() {
      const row = await getRow();
      return row ? [toHouseSettings(row)] : [];
    },
    async get() {
      const row = await getRow();
      return row ? toHouseSettings(row) : null;
    },
    async getById() {
      return this.get();
    },
    async create(input: CreateHouseSettingsInput) {
      const activeClient = getClient();
      const row = await activeClient.insert<HouseSettingsRow>("house_settings", removeUndefined({ house_id: activeClient.houseId, ...fromHouseSettings(input) }), {
        columns: settingsColumns
      });
      await activeClient.patch("houses", { id: `eq.${activeClient.houseId}` }, { name: input.houseName });
      return toHouseSettings({ ...row, houses: { name: input.houseName } });
    },
    async update(_id: string, input: UpdateHouseSettingsInput) {
      const activeClient = getClient();
      const rows = await activeClient.patch<HouseSettingsRow>("house_settings", { house_id: `eq.${activeClient.houseId}` }, removeUndefined(fromHouseSettings(input)), {
        columns: settingsColumns
      });
      if (input.houseName) {
        await activeClient.patch("houses", { id: `eq.${activeClient.houseId}` }, { name: input.houseName });
      }
      return toHouseSettings({ ...rows[0], houses: { name: input.houseName ?? rows[0].houses?.name ?? "" } });
    }
  };
}
