import type { CreateMemberInput, MembersRepository, UpdateMemberInput } from "./types";
import type { SupabaseRestClient } from "./supabaseClient";
import { createSupabaseRestClient } from "./supabaseClient";
import { fromMember, removeUndefined, toMember, type MemberRow } from "./supabaseMappers";

export function createMembersRepository(client?: SupabaseRestClient): MembersRepository {
  const getClient = () => client ?? createSupabaseRestClient();

  return {
    async list() {
      const activeClient = getClient();
      const rows = await activeClient.select<MemberRow>("house_members", { query: { house_id: `eq.${activeClient.houseId}`, order: "created_at.asc" } });
      return rows.map(toMember);
    },
    async getById(id) {
      const activeClient = getClient();
      const row = await activeClient.getOne<MemberRow>("house_members", id, { query: { house_id: `eq.${activeClient.houseId}` } });
      return row ? toMember(row) : null;
    },
    async create(input: CreateMemberInput) {
      const activeClient = getClient();
      const row = await activeClient.insert<MemberRow>("house_members", removeUndefined({ house_id: activeClient.houseId, ...fromMember(input) }));
      return toMember(row);
    },
    async update(id: string, input: UpdateMemberInput) {
      const activeClient = getClient();
      const rows = await activeClient.patch<MemberRow>(
        "house_members",
        { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` },
        removeUndefined(fromMember(input))
      );
      if (rows.length === 0) {
        throw new Error("멤버를 찾지 못했습니다. Supabase 멤버 초기화 SQL을 다시 실행해 주세요.");
      }
      return toMember(rows[0]);
    },
    async deactivate(id: string) {
      const activeClient = getClient();
      const rows = await activeClient.patch<MemberRow>("house_members", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, { is_active: false });
      if (rows.length === 0) {
        throw new Error("멤버를 찾지 못했습니다. Supabase 멤버 초기화 SQL을 다시 실행해 주세요.");
      }
      return toMember(rows[0]);
    }
  };
}
