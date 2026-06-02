import type { ChoreAssignmentsRepository, CreateChoreAssignmentInput, UpdateChoreAssignmentInput } from "./types";
import type { SupabaseRestClient } from "./supabaseClient";
import { createSupabaseRestClient } from "./supabaseClient";
import { fromChoreAssignment, removeUndefined, toChoreAssignment, type ChoreAssignmentRow } from "./supabaseMappers";

export function createChoreAssignmentsRepository(client?: SupabaseRestClient): ChoreAssignmentsRepository {
  const getClient = () => client ?? createSupabaseRestClient();

  return {
    async list() {
      const activeClient = getClient();
      const rows = await activeClient.select<ChoreAssignmentRow>("chore_assignments", { query: { house_id: `eq.${activeClient.houseId}`, deleted_at: "is.null", order: "due_date.asc" } });
      return rows.map(toChoreAssignment);
    },
    async getById(id) {
      const activeClient = getClient();
      const row = await activeClient.getOne<ChoreAssignmentRow>("chore_assignments", id, {
        query: { house_id: `eq.${activeClient.houseId}`, deleted_at: "is.null" }
      });
      return row ? toChoreAssignment(row) : null;
    },
    async create(input: CreateChoreAssignmentInput) {
      const activeClient = getClient();
      const row = await activeClient.insert<ChoreAssignmentRow>("chore_assignments", removeUndefined({ house_id: activeClient.houseId, ...fromChoreAssignment(input) }));
      return toChoreAssignment(row);
    },
    async update(id: string, input: UpdateChoreAssignmentInput) {
      const activeClient = getClient();
      const rows = await activeClient.patch<ChoreAssignmentRow>(
        "chore_assignments",
        { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` },
        removeUndefined(fromChoreAssignment(input))
      );
      return toChoreAssignment(rows[0]);
    },
    async softDelete(id: string) {
      const activeClient = getClient();
      await activeClient.patch<ChoreAssignmentRow>("chore_assignments", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, { deleted_at: new Date().toISOString() });
    }
  };
}
