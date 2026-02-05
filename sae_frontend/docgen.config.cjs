module.exports = {
  componentsRoot: 'src',
  
  components: '**/*.vue',
  
  outDir: 'docs/components',
  
  getDestFile: (file, config) => {
   return file.replace(/\.vue$/, '.md')
  },

  templates: {
    component: (renderedUsage, doc) => {
      const { displayName, description, tags, props, events, slots, expose } = doc

      let md = `# ${displayName}\n\n`

      // Description du composant
      if (description) {
        md += `${description}\n\n`
      }

      // Exemple d'utilisation
      if (tags?.example) {
        md += `## Exemple\n\n`
        md += `\`\`\`vue\n`
        tags.example.forEach(ex => {
          md += `${ex.description}\n`
        })
        md += `\`\`\`\n\n`
      }

      // Props
      if (props && props.length) {
        md += `## Props\n\n`
        md += `| Nom | Type | Requis | Défaut | Description |\n`
        md += `|-----|------|--------|--------|-------------|\n`
        props.forEach(prop => {
          const type = prop.type?.name || 'any'
          const required = prop.required ? '✅' : '❌'
          const defaultVal = prop.defaultValue?.value ?? '-'
          const desc = prop.description || '-'
          md += `| \`${prop.name}\` | \`${type}\` | ${required} | ${defaultVal} | ${desc} |\n`
        })
        md += '\n'
      }

      // Events
      if (events && events.length) {
        md += `## Événements\n\n`
        md += `| Nom | Description |\n`
        md += `|-----|-------------|\n`
        events.forEach(event => {
          md += `| \`${event.name}\` | ${event.description || '-'} |\n`
        })
        md += '\n'
      }

      // Slots
      if (slots && slots.length) {
        md += `## Slots\n\n`
        md += `| Nom | Description |\n`
        md += `|-----|-------------|\n`
        slots.forEach(slot => {
          md += `| \`${slot.name}\` | ${slot.description || '-'} |\n`
        })
        md += '\n'
      }

      // Expose
      if (expose && expose.length) {
        md += `## API Exposée (expose)\n\n`
        md += `| Nom | Description |\n`
        md += `|-----|-------------|\n`
        expose.forEach(exp => {
          md += `| \`${exp.name}\` | ${exp.description || '-'} |\n`
        })
        md += '\n'
      }

      return md
    }
  }
}
