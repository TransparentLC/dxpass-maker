import fs from 'node:fs';
import path from 'node:path';
import { fontSplit } from 'cn-font-split';

const shortChunkName = true;

for (const font of [
    'public/font/SEGA_MaruGothic-DB.ttf',
    'public/font/LXGW975YuanSC-500W.ttf'
]){
    const parsed = path.parse(font);
    const outDir = path.join(parsed.dir, parsed.name);
    await fs.promises.rm(outDir, { recursive: true, force: true }).catch(() => {});
    await fs.promises.mkdir(outDir);
    await fontSplit({
        input: font,
        outDir,
        chunkSize: 64 * 1024,
        testHtml: !shortChunkName,
        reporter: !shortChunkName,
    });

    if (shortChunkName) {
        await fs.promises.rm(path.join(outDir, 'index.proto'));
        const mapping = (await fs.promises.readdir(outDir)).reduce((a, c) => {
            const parsed = path.parse(c);
            if (parsed.ext !== '.woff2') return a;
            a.push([
                c,
                Buffer.from(parsed.name, 'hex')
                    .toString('base64')
                    .replaceAll('+', '-')
                    .replaceAll('/', '_')
                    .replaceAll('=', '').substring(0, 4) + '.woff2',
            ]);
            return a;
        }, [] as [string, string][]);
        for (const [k, v] of mapping) {
            console.log(k, '->', v);
        }
        await Promise.all(mapping.map(([k, v]) => fs.promises.rename(
            path.join(outDir, k),
            path.join(outDir, v),
        )));
        let css = await fs.promises.readFile(path.join(outDir, 'result.css'), { encoding: 'utf-8' });
        css = css.replaceAll(`local("${parsed.name}"),`, '');
        for (const [k, v] of mapping) {
            css = css.replaceAll(`url("./${k}")format("woff2")`, `url("./${v}")format("woff2")`);
        }
        await fs.promises.writeFile(path.join(outDir, 'result.css'), css);
    }
}