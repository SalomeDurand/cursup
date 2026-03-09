module.exports = {
  componentsRoot: 'src',

  components: '**/*.vue',

  outDir: 'docs/components',

  getDestFile: (file) => {
   return file.replace(/\.vue$/, '.md')
  }
}
