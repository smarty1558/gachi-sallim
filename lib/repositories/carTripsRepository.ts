import type { CarTripsRepository, CreateCarTripInput, UpdateCarTripInput } from "./types";
import type { SupabaseRestClient } from "./supabaseClient";
import { createSupabaseRestClient } from "./supabaseClient";
import { fromCarTrip, fromCarTripPassenger, removeUndefined, toCarTrip, type CarTripRow } from "./supabaseMappers";

const carTripColumns = "*,car_trip_passengers(member_id,share_type,amount,ratio)";

export function createCarTripsRepository(client?: SupabaseRestClient): CarTripsRepository {
  const getClient = () => client ?? createSupabaseRestClient();

  async function replacePassengers(carTripId: string, passengers: CreateCarTripInput["passengers"]) {
    const activeClient = getClient();
    await activeClient.delete("car_trip_passengers", { car_trip_id: `eq.${carTripId}`, house_id: `eq.${activeClient.houseId}` });
    for (const passenger of passengers) {
      await activeClient.insert("car_trip_passengers", fromCarTripPassenger(carTripId, activeClient.houseId, passenger));
    }
  }

  return {
    async list() {
      const activeClient = getClient();
      const rows = await activeClient.select<CarTripRow>("car_trips", { columns: carTripColumns, query: { house_id: `eq.${activeClient.houseId}`, deleted_at: "is.null", order: "date.desc" } });
      return rows.map(toCarTrip);
    },
    async getById(id) {
      const activeClient = getClient();
      const row = await activeClient.getOne<CarTripRow>("car_trips", id, { columns: carTripColumns, query: { house_id: `eq.${activeClient.houseId}`, deleted_at: "is.null" } });
      return row ? toCarTrip(row) : null;
    },
    async create(input: CreateCarTripInput) {
      const activeClient = getClient();
      const row = await activeClient.insert<CarTripRow>("car_trips", removeUndefined({ house_id: activeClient.houseId, ...fromCarTrip(input) }), { columns: "*" });
      await replacePassengers(row.id, input.passengers);
      return (await this.getById(row.id)) ?? toCarTrip(row);
    },
    async update(id: string, input: UpdateCarTripInput) {
      const activeClient = getClient();
      const rows = await activeClient.patch<CarTripRow>("car_trips", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, removeUndefined(fromCarTrip(input)), {
        columns: "*"
      });
      if (input.passengers) {
        await replacePassengers(id, input.passengers);
      }
      return (await this.getById(id)) ?? toCarTrip(rows[0]);
    },
    async softDelete(id: string) {
      const activeClient = getClient();
      await activeClient.patch<CarTripRow>("car_trips", { id: `eq.${id}`, house_id: `eq.${activeClient.houseId}` }, { deleted_at: new Date().toISOString() });
    }
  };
}
