import type { Chore, ChoreAssignment, HouseSettings, Member } from "../types";

export interface GenerateMonthlyChoreAssignmentsInput {
  members: Member[];
  chores: Chore[];
  year: number;
  month: number;
  previousAssignments: ChoreAssignment[];
  settings: HouseSettings;
}

export interface MonthWeek {
  week: number;
  startsAt: Date;
  endsAt: Date;
}

interface Workload {
  assignments: number;
  difficulty: number;
  weeklyDifficulty: Map<number, number>;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function generateMonthlyChoreAssignments({
  members,
  chores,
  year,
  month,
  previousAssignments,
  settings
}: GenerateMonthlyChoreAssignmentsInput): ChoreAssignment[] {
  const activeMembers = members.filter((member) => member.isActive);
  const activeChores = chores.filter((chore) => chore.isActive && chore.frequency !== "as_needed");

  if (activeMembers.length === 0 || activeChores.length === 0) {
    return [];
  }

  const weeks = getMonthWeeks(year, month, settings.choreWeekStartsOn);
  const workloads = createInitialWorkloads(activeMembers, previousAssignments, chores);
  const assignments: ChoreAssignment[] = [];

  for (const week of weeks) {
    const weeklyChores = activeChores
      .filter((chore) => shouldScheduleChore(chore, week.week))
      .sort((a, b) => b.difficulty - a.difficulty || a.name.localeCompare(b.name, "ko-KR"));

    for (const chore of weeklyChores) {
      const member = selectChoreAssignee({
        members: activeMembers,
        chore,
        week: week.week,
        previousAssignments,
        workloads
      });

      const assignment: ChoreAssignment = {
        id: makeAssignmentId(year, month, week.week, chore.id),
        choreId: chore.id,
        memberId: member.id,
        year,
        month,
        week: week.week,
        dueDate: formatDateKey(getChoreDueDate(year, month, chore, week)),
        status: "pending",
        completedAt: null,
        note: null
      };

      assignments.push(assignment);
      addWorkload(workloads, member.id, chore.difficulty, week.week);
    }
  }

  return assignments.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.choreId.localeCompare(b.choreId));
}

export function getMonthWeeks(year: number, month: number, weekStartsOn: HouseSettings["choreWeekStartsOn"]): MonthWeek[] {
  const firstOfMonth = new Date(year, month - 1, 1);
  const lastOfMonth = new Date(year, month, 0);
  const startOffset = modulo(firstOfMonth.getDay() - weekStartsOn, 7);
  const firstWeekStart = addDays(firstOfMonth, -startOffset);
  const weeks: MonthWeek[] = [];

  for (let start = firstWeekStart, week = 1; start <= lastOfMonth; start = addDays(start, 7), week += 1) {
    weeks.push({
      week,
      startsAt: start,
      endsAt: addDays(start, 6)
    });
  }

  return weeks;
}

export function shouldScheduleChore(chore: Chore, week: number) {
  if (chore.frequency === "weekly") {
    return true;
  }

  if (chore.frequency === "biweekly") {
    return week % 2 === 1;
  }

  if (chore.frequency === "monthly") {
    return week === 1;
  }

  return false;
}

export function getChoreDueDate(year: number, month: number, chore: Chore, week: MonthWeek) {
  const firstOfMonth = new Date(year, month - 1, 1);
  const lastOfMonth = new Date(year, month, 0);

  if (chore.frequency === "monthly") {
    const day = clamp(chore.defaultDueDay, 1, lastOfMonth.getDate());
    return new Date(year, month - 1, day);
  }

  const normalizedDueDay = normalizeWeekday(chore.defaultDueDay);
  const dueDate = addDays(week.startsAt, modulo(normalizedDueDay - week.startsAt.getDay(), 7));

  if (dueDate < firstOfMonth) {
    return firstOfMonth;
  }

  if (dueDate > lastOfMonth) {
    return lastOfMonth;
  }

  return dueDate;
}

export function selectChoreAssignee({
  members,
  chore,
  week,
  previousAssignments,
  workloads
}: {
  members: Member[];
  chore: Chore;
  week: number;
  previousAssignments: ChoreAssignment[];
  workloads: Map<string, Workload>;
}) {
  const lastSameChoreMemberId = getLastSameChoreMemberId(previousAssignments, chore.id);

  return [...members].sort((a, b) => {
    const scoreA = getMemberScore(a.id, chore, week, workloads, lastSameChoreMemberId);
    const scoreB = getMemberScore(b.id, chore, week, workloads, lastSameChoreMemberId);

    return scoreA - scoreB || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
  })[0];
}

function createInitialWorkloads(members: Member[], previousAssignments: ChoreAssignment[], chores: Chore[]) {
  const choreDifficulty = new Map(chores.map((chore) => [chore.id, chore.difficulty]));
  const workloads = new Map<string, Workload>();

  for (const member of members) {
    workloads.set(member.id, {
      assignments: 0,
      difficulty: 0,
      weeklyDifficulty: new Map()
    });
  }

  for (const assignment of previousAssignments) {
    const workload = workloads.get(assignment.memberId);

    if (!workload) {
      continue;
    }

    workload.assignments += 1;
    workload.difficulty += choreDifficulty.get(assignment.choreId) ?? 1;
  }

  return workloads;
}

function getMemberScore(
  memberId: string,
  chore: Chore,
  week: number,
  workloads: Map<string, Workload>,
  lastSameChoreMemberId?: string
) {
  const workload = workloads.get(memberId);
  const weeklyDifficulty = workload?.weeklyDifficulty.get(week) ?? 0;
  const repeatPenalty = memberId === lastSameChoreMemberId ? 100 : 0;
  const projectedAverageDifficultyPenalty = getProjectedAverageDifficultyPenalty(memberId, chore.difficulty, workloads);

  return (
    (workload?.assignments ?? 0) * 10 +
    (workload?.difficulty ?? 0) * 2 +
    weeklyDifficulty * 8 +
    projectedAverageDifficultyPenalty * 20 +
    chore.difficulty +
    repeatPenalty
  );
}

export function getAverageChoreDifficulty(workload: Pick<Workload, "assignments" | "difficulty">) {
  if (workload.assignments === 0) {
    return 0;
  }

  return workload.difficulty / workload.assignments;
}

function getProjectedAverageDifficultyPenalty(memberId: string, addedDifficulty: number, workloads: Map<string, Workload>) {
  const workload = workloads.get(memberId);
  const currentDifficulty = workload?.difficulty ?? 0;
  const currentAssignments = workload?.assignments ?? 0;
  const projectedAverage = getAverageChoreDifficulty({
    difficulty: currentDifficulty + addedDifficulty,
    assignments: currentAssignments + 1
  });
  const totalDifficultyAfter = [...workloads.values()].reduce((total, item) => total + item.difficulty, addedDifficulty);
  const totalAssignmentsAfter = [...workloads.values()].reduce((total, item) => total + item.assignments, 1);
  const targetAverage = totalDifficultyAfter / totalAssignmentsAfter;

  return Math.abs(projectedAverage - targetAverage);
}

function addWorkload(workloads: Map<string, Workload>, memberId: string, difficulty: number, week: number) {
  const workload = workloads.get(memberId);

  if (!workload) {
    return;
  }

  workload.assignments += 1;
  workload.difficulty += difficulty;
  workload.weeklyDifficulty.set(week, (workload.weeklyDifficulty.get(week) ?? 0) + difficulty);
}

function getLastSameChoreMemberId(previousAssignments: ChoreAssignment[], choreId: string) {
  return [...previousAssignments]
    .filter((assignment) => assignment.choreId === choreId)
    .sort((a, b) => b.year - a.year || b.month - a.month || b.week - a.week)[0]?.memberId;
}

function makeAssignmentId(year: number, month: number, week: number, choreId: string) {
  return `assignment-${year}-${String(month).padStart(2, "0")}-w${week}-${choreId}`;
}

function formatDateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function normalizeWeekday(day: number) {
  if (day === 7) {
    return 0;
  }

  return clamp(day, 0, 6);
}

function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}
