// SemVer 2.0.0. Only build identifiers may consist of zero-padded digits.
const numeric = '(?:0|[1-9][0-9]*)'
const prerelease = '(?:' + numeric + '|[0-9]*[A-Za-z-][A-Za-z0-9-]*)'
const build = '[A-Za-z0-9-]+'
export const SEMVER = new RegExp(
  '^' +
    [numeric, numeric, numeric].join('\\.') +
    '(?:-' +
    prerelease +
    '(?:\\.' +
    prerelease +
    ')*)?' +
    '(?:\\+' +
    build +
    '(?:\\.' +
    build +
    ')*)?$',
)

export const validVersion = (value) => typeof value === 'string' && SEMVER.test(value)
