(() => {
  'use strict';
  const themes = ['dawn', 'daylight', 'afternoon', 'twilight', 'night', 'midnight'];
  const labels = ['Dawn', 'Daylight', 'Afternoon', 'Twilight', 'Night', 'Midnight'];
  const starts = ['6 AM', '10 AM', '2 PM', '6 PM', '10 PM', '2 AM'];
  const roots = ['#fff4eb', '#f3f8f7', '#fff4df', '#f3effa', '#111d30', '#101e1d'];
  const root = document.documentElement;
  const formatter = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', hour:'numeric', hourCycle:'h23'});
  let timer;
  function refresh() {
    const now = new Date();
    const hour = Number(formatter.format(now));
    const index = Math.floor((hour + 18) % 24 / 4);
    root.dataset.theme = themes[index];
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = roots[index];
    document.querySelectorAll('[data-theme-clock]').forEach(el => {
      el.textContent = labels[index] + ' · ' + starts[index] + '–' + starts[(index+1)%6] + ' IST';
    });
    clearTimeout(timer);
    const nextHours = 4 - (hour + 18) % 4;
    const indiaMinutes = (now.getUTCMinutes() + 30) % 60;
    const ms = ((nextHours * 60 - indiaMinutes) * 60 - now.getUTCSeconds()) * 1000 - now.getUTCMilliseconds();
    // Re-read the clock hourly at minimum, and just after the exact boundary.
    timer = setTimeout(refresh, Math.min(ms + 25, 3600000));
  }
  refresh();
  document.addEventListener('DOMContentLoaded', refresh, {once:true});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
})();
