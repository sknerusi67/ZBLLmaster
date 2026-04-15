import fs from 'fs';
import path from 'path';

function searchDir(dir: string, keyword: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      searchDir(fullPath, keyword);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.ts')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes(keyword)) {
        console.log(`Found in ${fullPath}`);
        // print the line
        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].includes(keyword)) {
            console.log(`  ${i + 1}: ${lines[i].trim()}`);
          }
        }
      }
    }
  }
}

searchDir('node_modules/cubing', '2D');
