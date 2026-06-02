import type { ChoresRepository, CreateChoreInput, UpdateChoreInput } from "./types";
import type { SupabaseRestClient } from "./supabaseClient";
import { createSupabaseRestClient } from "./supabaseClient";
import { fromChore, removeUndefined, toChore, type ChoreRow } from "./supabaseMappers";

export function createChoresRepository(client?: SupabaseRestClient): ChoresRepository {
  const getClient = () => client ?? createSupabaseRestClient();

  return {
    async list() {
      const activeClient = getClient();
      const rows = await activeClient.select<ChoreRow>("chores", { query: { house_id: `eq.${activeClient.houseId}`, is_active: "eq.true", order: "created_at.asc" } });
      return rows.map(toChore);
    },
    async getById(id) {
      const activeClient = getClient();
      const row = await activeClient.getOne<ChoreRow>("chores", id, { query: { house_id: `eq.${activeClient.houseId}` } });
      return row ? toChore(row) : null;
    },
    async create(input: CreateChoreInput) {
      const activeClient = getClient();
      const row = await activeClient.insert<ChoreRow>("chores", removeUndefined({ house_id: activeClient.houseId, ...fromChore(input) }));
      return toChore(row);
    },
    async update(id: string, input: UpdateChoreInput) {
      const activeClient = getClient();
      const rows = await activeClient.patch<ChoreRow>("chores", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, removeUndefined(fromChore(input)));
      return toChore(rows[0]);
    },
    async deactivate(id: string) {
      const activeClient = getClient();
      const rows = await activeClient.patch<ChoreRow>("chores", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, { is_active: false });
      return toChore(rows[0]);
    }
  };
}
