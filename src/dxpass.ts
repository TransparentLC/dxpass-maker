import qrcode from 'qrcode';
// @ts-expect-error
import { getBestVersionForData } from 'qrcode/lib/core/version';
// @ts-expect-error
import qrcodeSegments from 'qrcode/lib/core/segments';
import spritesheetUntyped from './assets/sprite.json';

type DXPASSType = 'bronze' | 'silver' | 'gold' | 'freedom';
type DXPASSPerk = 'blank' | 'freedom' | 'level' | 'master' | 'rating' | 'power-bronze' | 'power-silver' | 'power-gold' | 'power-platinum';

const spritesheet = spritesheetUntyped as Record<keyof typeof spritesheetUntyped, [number, number, number, number]>;

const canvas = {
    front: document.createElement('canvas'),
    back: document.createElement('canvas'),
    mask: document.createElement('canvas'),
    holographic: document.createElement('canvas'),
    composite: document.createElement('canvas'),
};

Object.values(canvas).forEach(e => {
    e.classList.add('chessboard-background-light');
    e.width = 768;
    e.height = 1052;
});

const canvasCtx = Object.fromEntries(Object.entries(canvas).map(([k, v]) => [k, v.getContext('2d')!]))  as Record<keyof typeof canvas, CanvasRenderingContext2D>;

const loadImage = (src: string | Blob) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image;
    image.crossOrigin = 'anonymous';
    image.onload = () => {
        (image.width && image.height) ? resolve(image) : reject(`Cannot decode image: ${src}`);
        src instanceof Blob && URL.revokeObjectURL(image.src);
    };
    image.onerror = () => reject(`Cannot load image: ${src}`);
    image.src = src instanceof Blob ? URL.createObjectURL(src) : src;
});

const ensureJXLSupport = async () => {
    try {
        await loadImage('data:image/jxl;base64,/wp/QCQIBgEAFABLEiRhAA');
    } catch (_) {
        console.log('Using jxl-rs-polyfill');
        const { JXLPolyfill } = await import('jxl-rs-polyfill');
        await (new JXLPolyfill).start();
    }
};

const fontFamily = (size: number, zhOnly: boolean = false) => `${size}px ${zhOnly ? '' : 'SEGA_MaruGothic-DB,'}"LXGW 975 Yuan SC 500W"`;

const renderDXPass = async (config: {
    type: DXPASSType,
    chara: HTMLImageElement,
    charaRegion?: [number, number, number, number],
    background: HTMLImageElement,
    backgroundRegion?: [number, number, number, number],
    rating: number,
    playerName: string,
    friendCode: string,
    charaName: string,
    date: Date | number | string,
    perks: DXPASSPerk[],
    qrcode?: string,
    aime: string,
    version: string,
    charaAsMask: boolean,
    playerNameFullWidth: boolean,
    playerNameZhFont: boolean,
    charaNameZhFont: boolean,
}) => {
    Object.values(canvasCtx).forEach(e => e.clearRect(0, 0, 768, 1052));
    const sprites = await loadImage(new URL('assets/sprite.webp', import.meta.url).href);

    const drawSprite = (ctx: CanvasRenderingContext2D, key: keyof typeof spritesheet, dx: number, dy: number) => ctx.drawImage(
        sprites,
        ...spritesheet[key],
        dx, dy,
        spritesheet[key][2],
        spritesheet[key][3],
    );
    const drawText = async (ctx: CanvasRenderingContext2D, font: string, text: string, dx: number, dy: number, align: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, mx?: number, my?: number) => {
        ctx.save();
        await document.fonts.load(font, text);
        ctx.font = font;
        const metrics = ctx.measureText(text);
        const w = metrics.width;
        const h = metrics.fontBoundingBoxDescent - metrics.fontBoundingBoxAscent;
        let x = dx;
        let y = dy;
        switch (align) {
            case 1:
                y -= h;
                break;
            case 2:
                x -= w / 2;
                y -= h;
                break;
            case 3:
                x -= w;
                y -= h;
                break;
            case 4:
                y -= h / 2;
                break;
            case 5:
                x -= w / 2;
                y -= h / 2;
                break;
            case 6:
                x -= w;
                y -= h / 2;
                break;
            case 7:
                break;
            case 8:
                x -= w / 2;
                break;
            case 9:
                x -= w;
                break;
        }
        ctx.translate(Math.round(x), Math.round(y));
        ctx.scale((mx && w > mx) ? (mx / w) : 1, (my && h > my) ? (my / h) : 1);
        ctx.fillText(text, 0, 0);
        ctx.restore();
    };

    const ratingLevel = [1000, 2000, 4000, 7000, 10000, 12000, 13000, 14000, 14500, 15000].reduce((acc, cur) => acc + Number(config.rating >= cur), 0);
    if (config.playerNameFullWidth) {
        config.playerName = config.playerName.replace(/[A-Za-z\d]/g, m => String.fromCharCode(m.charCodeAt(0) + 0xFEE0)).replaceAll(' ', '　');
    }
    if (!(config.date instanceof Date)) {
        config.date = new Date(config.date);
    }
    if (!config.charaRegion) {
        config.charaRegion = [0, 0, config.chara.width, config.chara.height];
    }
    if (!config.backgroundRegion) {
        config.backgroundRegion = [0, 0, config.background.width, config.background.height];
    }

    {
        const ctx = canvasCtx.front;
        ctx.save();

        ctx.drawImage(config.background, ...config.backgroundRegion, 0, 0, canvas.front.width, canvas.front.height);
        if (!config.charaAsMask) ctx.drawImage(config.chara, ...config.charaRegion, 0, 0, canvas.front.width, canvas.front.height);
        drawSprite(ctx, `${config.type}-frame-upper`, 0, 0);
        drawSprite(ctx, `${config.type}-frame-lower`, 0, 987);
        drawSprite(ctx, `${config.type}-icon`, ...({
            bronze: [60, 27],
            silver: [55, 24],
            gold: [47, 24],
            freedom: [45, 21],
        } as Record<string, [number, number]>)[config.type]);

        drawSprite(ctx, `rating-${ratingLevel}` as keyof typeof spritesheet, 461, 32);
        config.rating.toString().split('').forEach((e, i, a) => {
            drawSprite(ctx, `num-${e}` as keyof typeof spritesheet, 719 - (a.length - i) * 29, 52);
        });

        drawSprite(ctx, 'player-name', 457, 107);
        await drawText(ctx, fontFamily(28, config.playerNameZhFont), config.playerName, 470, 128, 4, 182);

        drawSprite(ctx, 'friend-code', 457, 148);
        if (config.friendCode) {
            await drawText(ctx, fontFamily(config.friendCode.length > 13 ? 19 : 20), config.friendCode, 628, 165, 5);
        } else {
            drawSprite(ctx, 'friend-code-empty', 533, 160);
        }

        drawSprite(ctx, 'chara-name', 0, 790);
        for (let fontSize = 15; fontSize >= 11; fontSize--) {
            ctx.font = fontFamily(fontSize, config.charaNameZhFont);
            await document.fonts.load(ctx.font, config.charaName);
            const metrics = ctx.measureText(config.charaName);
            if (metrics.width > 230 && fontSize > 11) continue;
            await drawText(ctx, ctx.font, config.charaName, 140, 809, 5);
            break;
        }
        await drawText(ctx, fontFamily(15), 'ブースト期限', 37, 840, 4);
        await drawText(ctx, fontFamily(20), `${config.date.getFullYear()}/${(config.date.getMonth() + 1).toString().padStart(2, '0')}/${config.date.getDate().toString().padStart(2, '0')}`, 151, 840, 4);

        config.perks.slice(0, 3).forEach((e, i) => {
            drawSprite(ctx, `perk-${e}` as keyof typeof spritesheet, 28 + i * 107, 870);
        });

        drawSprite(ctx, 'qrcode-base', 556, 841);
        if (config.qrcode) {
            const version = getBestVersionForData(qrcodeSegments.fromString(config.qrcode, 40), 'M');
            const qr = await qrcode.toCanvas(config.qrcode, {
                version,
                errorCorrectionLevel: 'M',
                margin: 0,
                scale: version == 1 ? 5 : (version <= 3 ? 4 : 3),
            });
            ctx.drawImage(qr, Math.round(635.5 - qr.width / 2), Math.round(920.5 - qr.height / 2));
        } else {
            drawSprite(ctx, 'qrcode-dummy', 581, 866);
        }

        drawSprite(ctx, 'serial-code', 141, 1000);
        config.aime = (config.aime.padStart(20, '0').match(/.{1,4}/g) ?? []).join(' ');
        ctx.fillStyle = '#fff';
        ctx.font = fontFamily(16);
        await drawText(ctx, ctx.font, config.aime, 156, 1014, 4);
        await drawText(ctx, ctx.font, config.version, 425 - Math.max(0, ctx.measureText(config.version).width - 190), 1014, 4);

        ctx.restore();
    }

    {
        const ctx = canvasCtx.back;
        ctx.save();
        ctx.translate(canvas.back.width, 0);
        ctx.scale(-1, 1);

        if (config.charaAsMask) {
            ctx.drawImage(config.chara, ...config.charaRegion, 0, 0, canvas.back.width, canvas.back.height);
            ctx.globalCompositeOperation = 'source-in';
            ctx.drawImage(config.background, ...config.backgroundRegion, 0, 0, canvas.back.width, canvas.back.height);
        } else {
            ctx.drawImage(config.chara, ...config.charaRegion, 0, 0, canvas.back.width, canvas.back.height);
        }
        ctx.globalCompositeOperation = 'destination-over';

        ctx.fillStyle = '#fff';
        ctx.fillRect(657, 112, 48, 36);
        drawSprite(ctx, 'player-name', 457, 107);

        ctx.fillStyle = '#3e5bae';
        ctx.fillRect(471, 153, 50, 25);
        drawSprite(ctx, 'friend-code', 457, 148);

        drawSprite(ctx, 'chara-name', 0, 790);

        config.perks.slice(0, 3).forEach((_e, i) => {
            drawSprite(ctx, 'perk-blank', 28 + i * 107, 870);
        });

        drawSprite(ctx, 'qrcode-base', 556, 841);

        if (config.charaAsMask) ctx.drawImage(config.background, ...config.backgroundRegion, 0, 0, canvas.back.width, canvas.back.height);

        ctx.globalCompositeOperation = 'source-over';
        drawSprite(ctx, `${config.type}-icon`, ...({
            bronze: [60, 27],
            silver: [55, 24],
            gold: [47, 24],
            freedom: [45, 21],
        } as Record<string, [number, number]>)[config.type]);
        drawSprite(ctx, `${config.type}-frame-upper`, 0, 0);
        drawSprite(ctx, `${config.type}-frame-lower`, 0, 987);
        if (!config.charaAsMask) {
            ctx.globalCompositeOperation = 'destination-over';
            ctx.drawImage(config.background, ...config.backgroundRegion, 0, 0, canvas.back.width, canvas.back.height);
        }

        ctx.restore();
    }

    {
        const ctx = canvasCtx.mask;
        ctx.save();

        ctx.drawImage(config.chara, ...config.charaRegion, 0, 0, canvas.mask.width, canvas.mask.height);
        drawSprite(ctx, `${config.type}-frame-upper`, 0, 0);
        drawSprite(ctx, `${config.type}-frame-lower`, 0, 987);
        drawSprite(ctx, `${config.type}-icon`, ...({
            bronze: [60, 27],
            silver: [55, 24],
            gold: [47, 24],
            freedom: [45, 21],
        } as Record<string, [number, number]>)[config.type]);

        drawSprite(ctx, 'player-name', 457, 107);

        drawSprite(ctx, 'friend-code', 457, 148);

        drawSprite(ctx, 'chara-name', 0, 790);

        config.perks.slice(0, 3).forEach((e, i) => {
            drawSprite(ctx, `perk-${e}` as keyof typeof spritesheet, 28 + i * 107, 870);
        });

        drawSprite(ctx, 'qrcode-base', 556, 841);

        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.mask.width, canvas.mask.height);

        ctx.restore();
    }

    {
        const [
            horo,
            horoCharamask,
            horoFrameUpper,
            horoFrameLower,
            horoTexture,
        ] = await Promise.all([
            new URL('assets/horo.webp', import.meta.url).href,
            new URL('assets/horo-charamask.webp', import.meta.url).href,
            new URL('assets/horo-frame-upper.webp', import.meta.url).href,
            new URL('assets/horo-frame-lower.webp', import.meta.url).href,
            new URL('assets/horo-texture.avif', import.meta.url).href,
        ].map(loadImage));

        {
            const ctx = canvasCtx.holographic;
            ctx.save();

            ctx.drawImage(config.chara, ...config.charaRegion, 0, 0, canvas.holographic.width, canvas.holographic.height);
            ctx.globalCompositeOperation = 'source-in';
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.holographic.width, canvas.holographic.height);

            ctx.globalCompositeOperation = 'destination-over';
            ctx.drawImage(horo, 0, 0);
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(horoCharamask, 0, 0);
            ctx.drawImage(horoFrameUpper, 0, 0);
            ctx.drawImage(horoFrameLower, 0, 987);

            ctx.globalCompositeOperation = 'destination-out';
            for (let i = 0; i < 12; i++) {
                const rad = i / 12 * Math.PI * 2;
                const dx = Math.cos(rad) * 10;
                const dy = Math.sin(rad) * 10;
                drawSprite(ctx, `${config.type}-icon`, ...({
                    bronze: [60 + dx, 27 + dy],
                    silver: [55 + dx, 24 + dy],
                    gold: [47 + dx, 24 + dy],
                    freedom: [45 + dx, 21 + dy],
                } as Record<string, [number, number]>)[config.type]);
                drawSprite(ctx, `rating-${ratingLevel}` as keyof typeof spritesheet, 461 + dx, 32 + dy);
                drawSprite(ctx, 'player-name', 457 + dx, 107 + dy);
                drawSprite(ctx, 'friend-code', 457 + dx, 148 + dy);
                drawSprite(ctx, 'chara-name', 0 + dx, 790 + dy);
                config.perks.slice(0, 3).forEach((e, i) => {
                    drawSprite(ctx, `perk-${e}` as keyof typeof spritesheet, 28 + i * 107 + dx, 870 + dy);
                });
                drawSprite(ctx, 'qrcode-base', 556 + dx, 841 + dy);
            }

            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillRect(0, 0, canvas.holographic.width, canvas.holographic.height);

            ctx.restore();
        }

        {
            const ctx = canvasCtx.composite;
            ctx.save();

            ctx.drawImage(canvas.holographic, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.composite.width, canvas.composite.height);
            for (let i = 0; i < imageData.data.length; i += 4) {
                 imageData.data[i + 3] = 255 - (imageData.data[i] * .299 +  imageData.data[i + 1] * .587 +  imageData.data[i + 2] * .114);
            }
            ctx.putImageData(imageData, 0, 0);
            ctx.globalCompositeOperation = 'source-in';
            ctx.drawImage(horoTexture, 0, 0);
            ctx.globalCompositeOperation = 'destination-over';
            ctx.drawImage(canvas.front, 0, 0);

            ctx.restore();
        }
    }
};

export {
    canvas,
    canvasCtx,
    renderDXPass,
    loadImage,
    ensureJXLSupport,
};

export type {
    DXPASSType,
    DXPASSPerk
};
