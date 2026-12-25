export interface CountdownState {
  targetDate: Date;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isBirthdayToday: boolean;
  yearProgress: number; // 0 to 100
  formattedTarget: string;
}

export function getBirthdayCountdown(
  month = 1,
  day = 2,
  now: Date = new Date()
): CountdownState {
  const currentYear = now.getFullYear();
  const safeMonth = Math.min(12, Math.max(1, month)) - 1;
  const safeDay = Math.min(31, Math.max(1, day));

  const isBirthdayToday =
    now.getMonth() === safeMonth && now.getDate() === safeDay;

  let targetYear = currentYear;
  let targetDate = new Date(targetYear, safeMonth, safeDay, 0, 0, 0, 0);

  if (now.getTime() >= targetDate.getTime() && !isBirthdayToday) {
    targetYear = currentYear + 1;
    targetDate = new Date(targetYear, safeMonth, safeDay, 0, 0, 0, 0);
  }

  const prevBirthday = new Date(targetYear - 1, safeMonth, safeDay, 0, 0, 0, 0);
  const totalYearMs = Math.max(1, targetDate.getTime() - prevBirthday.getTime());
  const elapsedMs = Math.min(
    totalYearMs,
    Math.max(0, now.getTime() - prevBirthday.getTime())
  );
  const yearProgress = isBirthdayToday
    ? 100
    : Number(((elapsedMs / totalYearMs) * 100).toFixed(1));

  const diffMs = isBirthdayToday
    ? 0
    : Math.max(0, targetDate.getTime() - now.getTime());

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const formattedTarget = targetDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    targetDate,
    targetYear,
    days,
    hours,
    minutes,
    seconds,
    isBirthdayToday,
    yearProgress,
    formattedTarget,
  };
}

export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}
