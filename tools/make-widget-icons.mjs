// Convierte los iconos de línea de las tareas (src/data/tasks.tsx) en vectores de Android
// para el widget de tareas. Hay que volver a ejecutarlo si se cambia o se añade un icono:
//   node tools/make-widget-icons.mjs   (desde la carpeta del proyecto)
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('src/data/tasks.tsx', 'utf8');
const OUT = 'android/app/src/main/res/drawable';

// Cada tarea: { id: 'x', icon: <> ...trazos... </> }
for (const [, id, body] of src.matchAll(/id: '(\w+)', icon: <>([\s\S]*?)<\/>/g)) {
  const paths = [];
  for (const [, d] of body.matchAll(/<path d="([^"]+)"/g)) paths.push(d);
  // Android no tiene <circle>: se dibuja con dos arcos
  for (const [, cx, cy, r] of body.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) {
    const x = +cx - +r;
    paths.push(`M${x} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`);
  }
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generado por tools/make-widget-icons.mjs a partir de src/data/tasks.tsx -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
${paths.map(d => `    <path android:pathData="${d}" android:fillColor="#00000000" android:strokeColor="#ffffff"
        android:strokeWidth="1.7" android:strokeLineCap="round" android:strokeLineJoin="round" />`).join('\n')}
</vector>
`;
  writeFileSync(`${OUT}/ic_task_${id}.xml`, xml);
  console.log('ok', id, paths.length, 'trazos');
}
