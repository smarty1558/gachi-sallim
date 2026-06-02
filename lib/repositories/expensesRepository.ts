import type { CreateExpenseInput, ExpensesRepository, UpdateExpenseInput } from "./types";
import type { SupabaseRestClient } from "./supabaseClient";
import { createSupabaseRestClient } from "./supabaseClient";
import { fromExpense, fromExpenseParticipant, removeUndefined, toExpense, type ExpenseRow } from "./supabaseMappers";

const expenseColumns = "*,expense_participants(member_id,share_type,amount,ratio)";

export function createExpensesRepository(client?: SupabaseRestClient): ExpensesRepository {
  const getClient = () => client ?? createSupabaseRestClient();

  async function replaceParticipants(expenseId: string, participants: CreateExpenseInput["participants"]) {
    const activeClient = getClient();
    await activeClient.delete("expense_participants", { expense_id: `eq.${expenseId}`, house_id: `eq.${activeClient.houseId}` });
    for (const participant of participants) {
      await activeClient.insert("expense_participants", fromExpenseParticipant(expenseId, activeClient.houseId, participant));
    }
  }

  return {
    async list() {
      const activeClient = getClient();
      const rows = await activeClient.select<ExpenseRow>("expenses", { columns: expenseColumns, query: { house_id: `eq.${activeClient.houseId}`, deleted_at: "is.null", order: "date.desc" } });
      return rows.map(toExpense);
    },
    async getById(id) {
      const activeClient = getClient();
      const row = await activeClient.getOne<ExpenseRow>("expenses", id, { columns: expenseColumns, query: { house_id: `eq.${activeClient.houseId}`, deleted_at: "is.null" } });
      return row ? toExpense(row) : null;
    },
    async create(input: CreateExpenseInput) {
      const activeClient = getClient();
      const row = await activeClient.insert<ExpenseRow>("expenses", removeUndefined({ house_id: activeClient.houseId, ...fromExpense(input) }), { columns: "*" });
      await replaceParticipants(row.id, input.participants);
      return (await this.getById(row.id)) ?? toExpense(row);
    },
    async update(id: string, input: UpdateExpenseInput) {
      const activeClient = getClient();
      const rows = await activeClient.patch<ExpenseRow>("expenses", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, removeUndefined(fromExpense(input)), {
        columns: "*"
      });
      if (input.participants) {
        await replaceParticipants(id, input.participants);
      }
      return (await this.getById(id)) ?? toExpense(rows[0]);
    },
    async softDelete(id: string) {
      const activeClient = getClient();
      await activeClient.patch<ExpenseRow>("expenses", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, { deleted_at: new Date().toISOString() });
    }
  };
}
