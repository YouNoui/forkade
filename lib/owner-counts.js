// Read-only. Union inside Redis so the response contains no device identifiers.
// Daily challenge rankings are bests, not a history of submitted scores.
const countDevices = `-- forkade-count-devices
return #redis.call('ZUNION', #KEYS, unpack(KEYS))`;

async function ownerCounts(redis, games, days, now) {
  const boards = games.map(game => 'lb:' + game + ':all');
  const [devices, reports, ...entries] = await redis([
    ['EVAL', countDevices, String(boards.length), ...boards],
    ['HLEN', 'lb:reported'],
    ...boards.map(key => ['ZCARD', key]),
  ]);
  const visits = n => days.slice(-n).reduce((sum, row) => sum + row.visits, 0);
  return {
    asOf: new Date(now + 8 * 3600000).toISOString().slice(11, 19),
    devices, reports, visits: [visits(1), visits(7), visits(30)],
    games: games.map((game,i) => ({game, bests: entries[i]})),
  };
}
module.exports = {ownerCounts};
