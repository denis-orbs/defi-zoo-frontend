module.exports = {
  locales: ['en', 'zh'],
  output: 'src/locales/$LOCALE/translation.json',
  keySeparator: '.',
  namespaceSeparator: false,
  createOldCatalogs: false,
  defaultValue: (lng, ns, key) => `!!${key}`,
}
