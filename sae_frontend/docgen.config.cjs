module.exports = {
  componentsRoot: 'src',
  
  components: '**/*.vue',
  
  outDir: 'docs/components',
  
  getDestFile: (file, config) => {
   return file.replace(/\.vue$/, '.md')
  }
}
