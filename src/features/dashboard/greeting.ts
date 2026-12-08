export function greetingKey(hour = new Date().getHours()) {
  if (hour < 12) return "home.greetMorning" as const;
  if (hour < 18) return "home.greetAfternoon" as const;
  return "home.greetEvening" as const;
}
