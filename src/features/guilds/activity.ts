/** Guild activity report (roadmap d185): sign-ups per member across the guild's operations. */
export function activityReport(operations: ReadonlyArray<{ signups: ReadonlyArray<{ name: string }> }>) {
  const counts = new Map<string, number>();
  for (const operation of operations)
    for (const signup of operation.signups) counts.set(signup.name, (counts.get(signup.name) ?? 0) + 1);
  return {
    operations: operations.length,
    members: [...counts]
      .map(([name, signups]) => ({ name, signups }))
      .sort((a, b) => b.signups - a.signups || a.name.localeCompare(b.name)),
  };
}
