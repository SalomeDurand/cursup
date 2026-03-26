module.exports = {
  componentsRoot: 'src/components',
  components: '**/*.vue',
  outDir: 'docs/components',
  ignore: ['**/surveyValidator.ts', '**/survey/surveyValidator*'],
  getDestFile: (file) => {
    return file.replace(/\.vue$/, '.md')
  }
}
