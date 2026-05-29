module.exports = {
  componentsRoot: 'src/components',
  components: '**/*.vue',
  outDir: 'docs/components',
  getDestFile: (file, config) =>
    file.replace(config.componentsRoot, config.outDir).replace('.vue', '.md'),
}
