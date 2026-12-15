<template>
    <n-form>
        <n-grid cols="2" x-gap="12">
            <n-gi span="2">
                <n-form-item :show-label="false">
                    <n-flex vertical align="center" style="flex-grow:1">
                        <n-text>背景部分</n-text>
                        <n-image
                            :src="config.background"
                            :show-toolbar="false"
                            class="chessboard-background-dark force-visibility"
                            style="max-height:240px;aspect-ratio:768/1052"
                            :img-props="{ class: 'force-visibility' }"
                            @dragover="(e: DragEvent) => e.preventDefault()"
                            @drop="(e: DragEvent) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const file = Array.from(e.dataTransfer!.files).find(e => e.type.startsWith('image/'));
                                if (file) setBackground(file)
                            }"
                        >
                            <template #placeholder>
                                <n-card
                                    style="height:1052px;max-height:240px;aspect-ratio:768/1052"
                                    content-style="display:flex;justify-content:center;align-items:center;flex-direction:column"
                                >
                                    <n-spin></n-spin>
                                </n-card>
                            </template>
                        </n-image>
                        <n-button-group>
                            <n-button @click="selectFiles({ accept: 'image/*' }).then(files => setBackground(files![0]))">
                                <template #icon>
                                    <n-mdi :icon="mdiImageOutline"></n-mdi>
                                </template>
                                选择
                            </n-button>
                            <n-button @click="triggerCrop(config.background, config.backgroundRegion).then(region => config.backgroundRegion = region).catch(() => {})">
                                <template #icon>
                                    <n-mdi :icon="mdiCrop"></n-mdi>
                                </template>
                                裁剪
                            </n-button>
                        </n-button-group>
                    </n-flex>
                    <n-flex vertical align="center" style="flex-grow:1">
                        <n-text>立绘部分</n-text>
                        <n-image
                            :src="config.chara"
                            :show-toolbar="false"
                            class="chessboard-background-dark"
                            style="max-height:240px;aspect-ratio:768/1052"
                            :img-props="{ class: 'force-visibility' }"
                            @dragover="(e: DragEvent) => e.preventDefault()"
                            @drop="(e: DragEvent) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const file = Array.from(e.dataTransfer!.files).find(e => e.type.startsWith('image/'));
                                if (file) setChara(file)
                            }"
                        >
                            <template #placeholder>
                                <n-card
                                    style="height:1052px;max-height:240px;aspect-ratio:768/1052"
                                    content-style="display:flex;justify-content:center;align-items:center;flex-direction:column"
                                >
                                    <n-spin></n-spin>
                                </n-card>
                            </template>
                        </n-image>
                        <n-button-group>
                            <n-button @click="selectFiles({ accept: 'image/*' }).then(files => setChara(files![0]) )">
                                <template #icon><n-mdi :icon="mdiImageOutline"></n-mdi></template>
                                选择
                            </n-button>
                            <n-button @click="triggerCrop(config.chara, config.charaRegion).then(region => config.charaRegion = region).catch(() => {})">
                                <template #icon><n-mdi :icon="mdiCrop"></n-mdi></template>
                                裁剪
                            </n-button>
                        </n-button-group>
                    </n-flex>
                </n-form-item>
            </n-gi>
            <n-gi span="2">
                <n-form-item :show-label="false">
                    <n-button block secondary type="primary" @click="showPreset">
                        <template #icon><n-mdi :icon="mdiCardsOutline"></n-mdi></template>
                        使用官方卡片作为预设
                    </n-button>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="DXPASS 类型">
                    <n-select
                        v-model:value="config.type"
                        :options="[
                            { label: 'Bronze', value: 'bronze' },
                            { label: 'Silver', value: 'silver' },
                            { label: 'Gold', value: 'gold' },
                            { label: 'Freedom', value: 'freedom' },
                        ]"
                    ></n-select>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="Rating">
                    <n-input-number
                        v-model:value="config.rating"
                        :min="0"
                        :max="99999"
                        :precision="0"
                        style="width:100%"
                    ></n-input-number>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="玩家名称" :rule="{
                    trigger: ['blur', 'input'],
                    level: 'warning',
                    validator: () => {
                        const x = config.playerName;
                        if (x.length > 8) return new Error('过长的名称可能无法清晰显示');
                        return true;
                    },
                }">
                    <n-input-group>
                        <n-input
                            v-model:value="config.playerName"
                            type="text"
                            clearable
                        ></n-input>
                        <n-popover trigger="click">
                            <template #trigger>
                                <n-button>
                                    <template #icon><n-mdi :icon="mdiSymbol"></n-mdi></template>
                                </n-button>
                            </template>
                            <n-flex vertical>
                                <n-grid x-gap="8" y-gap="8" cols="5">
                                    <n-gi v-for="e in '・：；？！～／＋－×÷＝♂♀∀＃＆＊＠☆○◎◇□△▽♪†‡∑αβγθφψωДë＄（）．＿'.split('')">
                                        <n-button @click="config.playerName += e" circle>{{ e }}</n-button>
                                    </n-gi>
                                </n-grid>
                            </n-flex>
                        </n-popover>
                    </n-input-group>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="好友号码" :rule="{
                    trigger: ['blur', 'input'],
                    level: 'warning',
                    validator: () => {
                        const x = config.friendCode;
                        if (!x) return true;
                        if (x.length !== 13 && x.length !== 15) return new Error('必须是 13/15 位（日服/国服）');
                        return true;
                    },
                }">
                    <n-input
                        v-model:value="config.friendCode"
                        type="text"
                        placeholder="留空则用 --- 占位"
                        :allow-input="onlyAllowNumber"
                        clearable
                    ></n-input>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="角色名称">
                    <n-input
                        v-model:value="config.charaName"
                        type="text"
                        clearable
                    ></n-input>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="到期时间">
                    <n-input-group>
                        <n-date-picker v-model:value="config.date" type="date"></n-date-picker>
                        <n-button @click="config.date = Date.now() + 1209600000">14 天后</n-button>
                    </n-input-group>
                </n-form-item>
            </n-gi>
            <n-gi span="2">
                <n-form-item label="增益效果">
                    <n-space>
                        <n-tag
                            v-for="e, i in config.perks"
                            closable
                            @close="config.perks.splice(i, 1)"
                            :color="perkColor[e]"
                        >{{ e }}</n-tag>
                        <n-popover
                            v-if="config.perks.length < 3"
                            trigger="click"
                            placement="bottom"
                        >
                            <template #trigger>
                                <n-button size="small" dashed><n-mdi :icon="mdiPlus"></n-mdi></n-button>
                            </template>
                            <n-flex vertical>
                                <n-button
                                    v-for="e in ['blank', 'freedom', 'level', 'master', 'rating', 'power-bronze', 'power-silver', 'power-gold', 'power-platinum']"
                                    @click="config.perks.push(e)"
                                    ghost
                                    :color="perkColor[e].borderColor"
                                    :style="{ backgroundColor: perkColor[e].color, color: 'unset' }"
                                    size="small"
                                >{{ e }}</n-button>
                            </n-flex>
                        </n-popover>
                        <n-button size="small" @click="config.perks.length = 0; config.perks.push(...defaultPerksByTypes[config.type])">根据 DXPASS 类型设定</n-button>
                    </n-space>
                </n-form-item>
            </n-gi>
            <n-gi span="2">
                <n-form-item label="二维码内容">
                    <n-input
                        v-model:value="config.qrcode"
                        type="text"
                        placeholder="留空则会使用仿二维码图标占位"
                        :maxlength="100"
                        :count-graphemes="measureBytesLength"
                        show-count
                        clearable
                    ></n-input>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="AIME 卡号" :rule="{
                    trigger: ['blur', 'input'],
                    level: 'warning',
                    validator: () => {
                        const x = config.aime;
                        if (x.length !== 20) return new Error('AIME 卡号必须是 20 位');
                        return true;
                    },
                }">
                    <n-input-group>
                        <n-input
                            v-model:value="config.aime"
                            type="text"
                            placeholder="20 位"
                            :allow-input="onlyAllowNumber"
                            clearable
                        ></n-input>
                        <n-button @click="config.aime = randomAIME()">
                             <template #icon><n-mdi :icon="mdiDiceMultipleOutline"></n-mdi></template>
                        </n-button>
                    </n-input-group>
                </n-form-item>
            </n-gi>
            <n-gi>
                <n-form-item label="卡片编号">
                    <n-input
                        v-model:value="config.version"
                        type="text"
                        clearable
                    ></n-input>
                </n-form-item>
            </n-gi>
            <n-gi span="2">
                <n-form-item label="其他设定">
                    <n-grid cols="1 480:2" x-gap="12" y-gap="12">
                        <n-gi>
                            <n-flex>
                                <n-switch v-model:value="config.charaAsMask"></n-switch> 立绘仅作为背景蒙版
                            </n-flex>
                        </n-gi>
                        <n-gi>
                            <n-flex>
                                <n-switch v-model:value="config.playerNameFullWidth"></n-switch> 玩家名称转换为全角
                            </n-flex>
                        </n-gi>
                        <n-gi>
                            <n-flex>
                                <n-switch v-model:value="config.playerNameZhFont"></n-switch> 玩家名称仅使用中文字体
                            </n-flex>
                        </n-gi>
                        <n-gi>
                            <n-flex>
                                <n-switch v-model:value="config.charaNameZhFont"></n-switch> 角色名称仅使用中文字体
                            </n-flex>
                        </n-gi>
                        <n-gi>
                            <n-flex>
                                <n-switch v-model:value="config.formatOngekiCharaName"></n-switch> 简化音击角色名称
                            </n-flex>
                        </n-gi>
                    </n-grid>
                </n-form-item>
            </n-gi>
        </n-grid>
    </n-form>
</template>

<script setup lang="tsx">
import { nextTick, onMounted, reactive, ref, watch, type Ref } from 'vue';
import { mdiCardsOutline, mdiCrop, mdiDiceMultipleOutline, mdiImageOutline, mdiPlus, mdiSymbol, mdiMagnify } from '@mdi/js';
import NMdi from './mdi.vue';
import { renderDXPass, loadImage, type DXPASSPerk, type DXPASSType, ensureJXLSupport } from '../dxpass';
import selectFiles from '../select-files';
import { useDialog, useMessage } from 'naive-ui';
import { useCropper } from 'vue-picture-cropper';

const message = useMessage();
const dialog = useDialog();

const perkColor = {
    blank: { borderColor: '', color: '' },
    freedom: { borderColor: '#3f83e0', color: '#dcf0ff' },
    level: { borderColor: '#e9b229', color: '#ffeaa3' },
    master: { borderColor: '#c43cdc', color: '#ffe0ff' },
    rating: { borderColor: '#ff4c4c', color: '#ffe3df' },
    'power-bronze': { borderColor: '#b17f5a', color: '#ffe6ca' },
    'power-silver': { borderColor: '#90a6f7', color: '#e3eeff' },
    'power-gold': { borderColor: '#f5b302', color: '#ffe9a9' },
    'power-platinum': { borderColor: '#f492f8', color: '#ffdfff' },
};
const defaultPerksByTypes: Record<string, DXPASSPerk[]> = {
    bronze: ['power-bronze'],
    silver: ['power-silver'],
    gold: ['level', 'master', 'rating'],
    freedom: ['freedom', 'master', 'rating'],
};

const te = new TextEncoder;
const measureBytesLength = (s: string) => te.encode(s).length;
const onlyAllowNumber = (x: string) => !x || /^\d+$/.test(x);
const randomAIME = () => (Math.floor(Math.random() * 1e10).toString() + Math.floor(Math.random() * 1e10).toString()).padStart(20, '0');

const setChara = (file: File) => {
    URL.revokeObjectURL(config.chara);
    config.chara = URL.createObjectURL(file);
    config.charaRegion = undefined;
};
const setBackground = (file: File) => {
    URL.revokeObjectURL(config.background);
    config.background = URL.createObjectURL(file);
    config.backgroundRegion = undefined;
};

const configCharaRandom = Math.random();

const config = reactive({
    type: 'freedom' as DXPASSType,
    charaRegion: undefined as ([number, number, number, number] | undefined),
    background: (configCharaRandom < .2
        ? new URL('../assets/希望の鍵-bg.avif', import.meta.url).href
        : new URL('../assets/UI_CardBase_0000006_550001.avif', import.meta.url).href
    ),
    backgroundRegion: undefined as ([number, number, number, number] | undefined),
    // (.25, 10000) (.5, 13000) (.8, 15000)
    rating: Math.round(16000 * Math.log(31 * Math.random() + 1) / Math.log(32)),
    playerName: 'maimai',
    friendCode: '',
    date: Date.now() + 1209600000,
    perks: [] as DXPASSPerk[],
    qrcode: '',
    aime: randomAIME(),
    charaAsMask: false,
    playerNameFullWidth: true,
    playerNameZhFont: false,
    charaNameZhFont: false,
    formatOngekiCharaName: true,
    ...(configCharaRandom < .2 ? {
        chara: new URL('../assets/希望の鍵-fg.avif', import.meta.url).href,
        charaName: '希望の鍵',
        version: '[maimaiDX]1.55-0291',
    } : (configCharaRandom < .6 ? {
        chara: new URL('../assets/UI_CardChara_550105.avif', import.meta.url).href,
        charaName: 'ソルト（ぷりずむぷらす）',
        version: '[maimaiDX]1.55-0282',
    } : {
        chara: new URL('../assets/UI_CardChara_550106.avif', import.meta.url).href,
        charaName: 'みるく（ぷりずむぷらす）',
        version: '[maimaiDX]1.55-0283',
    })),
});
config.perks.push(...defaultPerksByTypes[config.type]);

const render = async () => {
    try {
        await ensureJXLSupport();
        const [chara, background] = await Promise.all([config.chara, config.background].map(loadImage));
        await renderDXPass({
            ...config,
            chara,
            background,
            charaName: config.formatOngekiCharaName
                ? config.charaName.replace(
                    /^【(N|R|SR|SR\+|SSR)】(.+?)(?:\[(.+?)\])?$/g,
                    (...m) => m[2] + (m[3] ? `（${m[3]}）` : ''),
                )
                : config.charaName,
        });
    } catch (err) {
        message.error((err as Error).toString());
    }
};

onMounted(render);
watch(config, render);

const triggerCrop = (img: string, region?: [number, number, number, number]) => new Promise<[number, number, number, number]>((resolve, reject) => {
    console.log(region);
    const [CropperComponent, cropper] = useCropper({
        img,
        options: {
            rotatable: false,
            scalable: false,
            autoCropArea: 1,
            aspectRatio: region ? undefined : 768 / 1052,
            data: (region ? {
                x: region[0],
                y: region[1],
                width: region[2],
                height: region[3],
            } : {}),
        },
    });
    const ratio = ref(!region);
    watch(ratio, () => {
        const instance = cropper.getInstance()!;
        instance.setAspectRatio(ratio.value ? 768 / 1052 : NaN);
    });
    const regionDisplay = ref([0, 0, 0, 0]);
    cropper.onInstanceEffect(
        instance => {
            if (!instance) return;
            const updateRegionDisplay = () => {
                const data = instance.getData(true);
                regionDisplay.value[0] = data.x;
                regionDisplay.value[1] = data.y;
                regionDisplay.value[2] = data.width;
                regionDisplay.value[3] = data.height;
            };
            instance.element.addEventListener('ready', updateRegionDisplay);
            instance.element.addEventListener('cropmove', updateRegionDisplay);
            instance.element.addEventListener('zoom', updateRegionDisplay);
        },
        { once: true },
    );
    dialog.create({
        title: '裁剪图片',
        maskClosable: false,
        icon: () => <NMdi icon={mdiCrop}></NMdi>,
        positiveText: '确认',
        negativeText: '取消',
        onPositiveClick: () => {
            const data = cropper.getInstance()!.getData();
            console.log(data);
            resolve([data.x, data.y, data.width, data.height]);
        },
        onNegativeClick: reject,
        onClose: reject,
        content: () => <>
            <n-flex vertical>
                <n-flex justify="center">
                    {
                        ['X', 'Y', 'W', 'H'].map((e, i) => (
                            <n-text>{ e }: <n-text code>{ regionDisplay.value[i] }</n-text></n-text>
                        ))
                    }
                </n-flex>
                <CropperComponent></CropperComponent>
                <n-flex>
                    <n-button
                        style="flex-grow:1"
                        disabled={!config.backgroundRegion}
                        onClick={() => {
                            ratio.value = false;
                            nextTick(() => {
                                const instance = cropper.getInstance()!;
                                const region = config.backgroundRegion!;
                                instance.setData({
                                    x: region[0],
                                    y: region[1],
                                    width: region[2],
                                    height: region[3],
                                });
                                instance.crop();
                            });
                        }}
                    >使用背景的裁剪区域</n-button>
                    <n-button
                        style="flex-grow:1"
                        disabled={!config.charaRegion}
                        onClick={() => {
                            ratio.value = false;
                            nextTick(() => {
                                const instance = cropper.getInstance()!;
                                const region = config.charaRegion!;
                                instance.setData({
                                    x: region[0],
                                    y: region[1],
                                    width: region[2],
                                    height: region[3],
                                });
                                instance.crop();
                            });
                        }}
                    >使用立绘的裁剪区域</n-button>
                </n-flex>
                <n-flex>
                    <n-switch value={ratio.value} onUpdate:value={(v: boolean) => ratio.value = v}></n-switch> 固定为卡片的长宽比
                </n-flex>
            </n-flex>
        </>,
    });
});

type Preset = {
    id: number,
    chara: string,
    background: string,
    charaName: string,
    version: string,
    charaAsMask: boolean,
    groupId: number;
    preview: string,
};

type Metadata = {
    groups: Record<number, string>,
    presets: Preset[],
};

const maimaiMetadata = ref<Metadata | null>(null);
const ongekiMetadata = ref<Metadata | null>(null);

const showPreset = () => {
    const filter = reactive<Record<string, { keyword: string, group: string | null }>>({
        maimai: {
            keyword: '',
            group: null,
        },
        ongeki: {
            keyword: '',
            group: null,
        },
    });
    const tab = ref('maimai');
    Promise.all([
        maimaiMetadata.value ? Promise.resolve() : fetch('https://fuwafuwa.akarin.dev/extract/sded/metadata/maimai.json')
            .then(r => r.json())
            .then((r: {
                maps: {
                    id: number,
                    name: string,
                }[],
                charas: {
                    id: number,
                    name: string,
                    mapId: number,
                    unique: number,
                    version: string
                    cardNumber: string,
                    option: string,
                }[],
            }) => {
                maimaiMetadata.value = {
                    groups: Object.fromEntries(r.maps.map(e => [e.id, e.name])),
                    presets: r.charas.map(e => ({
                        id: e.id,
                        chara: `https://fuwafuwa.akarin.dev/extract/sded/option/${e.option}/MAI/assets_mai/UI_CardChara_${e.id.toString().padStart(6, '0')}.jxl`,
                        background: `https://fuwafuwa.akarin.dev/extract/sded/option/${e.option}/MAI/assets_mai/UI_CardBase_0000004_${e.mapId.toString().padStart(6, '0')}.jxl`,
                        charaName: e.name,
                        version: e.cardNumber,
                        charaAsMask: false,
                        groupId: e.mapId,
                        preview: `https://fuwafuwa.akarin.dev/extract/sded/thumbnail/${e.option}/MAI/assets_mai/UI_CardChara_${e.id.toString().padStart(6, '0')}.avif`,
                    })),
                };
            })
            .catch(err => message.error((err as Error).toString())),
        ongekiMetadata.value ? Promise.resolve() : fetch('https://fuwafuwa.akarin.dev/extract/sded/metadata/ongeki.json')
            .then(r => r.json())
            .then((r: {
                schools: {
                    id: number,
                    name: string,
                }[],
                charas: {
                    id: number,
                    name: string,
                }[],
                rights: {
                    id: number,
                    name: string,
                }[],
                cards: {
                    id: number,
                    name: string,
                    nickname: string | null,
                    rarity: 'N' | 'R' | 'SR' | 'SRPlus' | 'SSR',
                    attribute: 'Fire' | 'Aqua' | 'Leaf',
                    charaId: number,
                    schoolId: number,
                    rightsId: number,
                    cardNumber: string,
                    maskOnly: boolean,
                    option: string,
                }[],
            }) => {
                ongekiMetadata.value = {
                    groups: Object.fromEntries(r.schools.map(e => [e.id, e.name])),
                    presets: r.cards.map(e => ({
                        id: e.id,
                        chara: e.maskOnly
                            ? `https://fuwafuwa.akarin.dev/extract/sded/option/${e.option}/MU3/assets_mu3/UI_Card_Chara_Mask_${e.id.toString().padStart(6, '0')}.jxl`
                            : `https://fuwafuwa.akarin.dev/extract/sded/option/${e.option}/MU3/assets_mu3/UI_Card_Chara_${e.id.toString().padStart(6, '0')}.jxl`,
                        background: (e.rarity === 'N' || e.rarity === 'R'
                            ? `https://fuwafuwa.akarin.dev/extract/sded/misc/UI_Card_BG_${e.rarity}_0${['Fire', 'Aqua', 'Leaf'].indexOf(e.attribute)}.jxl`
                            : `https://fuwafuwa.akarin.dev/extract/sded/option/${e.option}/MU3/assets_mu3/UI_Card_Chara_${e.id.toString().padStart(6, '0')}_P.jxl`
                        ),
                        charaName: e.name,
                        version: e.cardNumber,
                        charaAsMask: e.maskOnly,
                        groupId: e.schoolId,
                        preview: `https://fuwafuwa.akarin.dev/extract/sded/thumbnail/${e.option}/MU3/assets_mu3/UI_Card_${e.id.toString().padStart(6, '0')}_S.avif`,
                    })),
                };
            })
            .catch(err => message.error((err as Error).toString())),
    ]);
    const setPreset = (preset: Preset) => {
        URL.revokeObjectURL(config.chara);
        URL.revokeObjectURL(config.background);
        config.chara = preset.chara;
        config.background = preset.background;
        config.charaName = preset.charaName;
        config.version = preset.version;
        config.charaAsMask = preset.charaAsMask;
        config.charaRegion = undefined;
        config.backgroundRegion = undefined;
    };
    const presetDialog = dialog.create({
        title: '官方卡片预设',
        icon: () => <NMdi icon={mdiCardsOutline}></NMdi>,
        content: () => <>
            <n-flex vertical>
                <n-tabs type="segment" animated v-model:value={tab.value}>
                    {
                        ([
                            ['maimai', 'maimai', maimaiMetadata],
                            ['ongeki', 'O.N.G.E.K.I.', ongekiMetadata],
                        ] as [string, string, Ref<Metadata | null>][]).map(([name, tab, metadata]) => (
                            <n-tab-pane displayDirective="show" key={name} name={name} tab={tab}>
                                {
                                    metadata.value
                                        ? <n-flex vertical>
                                            <n-input
                                                value={filter[name].keyword}
                                                onUpdate:value={(v: string) => filter[name].keyword = v}
                                                type="text"
                                                clearable
                                                placeholder="搜索卡片名称"
                                            >
                                                {{
                                                    prefix: () => <NMdi icon={mdiMagnify}></NMdi>,
                                                }}
                                            </n-input>
                                            <n-select
                                                value={filter[name].group}
                                                onUpdate:value={(v: string | null) => filter[name].group = v}
                                                placeholder="选择区域"
                                                options={[
                                                    { label: '（全部区域）', value: null },
                                                    ...Object.entries(metadata.value.groups).map(([k, v]) => ({ label: v, value: k })).sort((a, b) => a.label.localeCompare(b.label))
                                                ]}
                                            ></n-select>
                                            <n-virtual-list
                                                style="max-height:480px"
                                                item-size={68}
                                                items={metadata.value.presets.filter(e => (!filter[name].keyword || e.charaName.includes(filter[name].keyword)) && (filter[name].group === null || e.groupId === Number(filter[name].group)))}
                                            >
                                                {{
                                                    default: ({ item }: { item: Preset }) => (
                                                        <n-button
                                                            key={item.id}
                                                            quaternary
                                                            block
                                                            style="margin-bottom:4px;padding:8px;height:64px;justify-content:start;text-align:start"
                                                            onClick={() => { setPreset(item); presetDialog.destroy() }}
                                                        >
                                                            <n-flex align="center" size="small">
                                                                <n-image
                                                                    src={item.preview}
                                                                    height={48}
                                                                    preview-disabled
                                                                    style="border-radius:4px;aspect-ratio:768/1052"
                                                                >
                                                                    {{
                                                                        placeholder: () => <n-spin size="small"></n-spin>
                                                                    }}
                                                                </n-image>
                                                                <n-flex vertical size="small" style="min-width:0;flex:1 1 0">
                                                                    <n-text
                                                                        style="text-overflow:ellipsis;overflow:hidden;max-width:calc(min(100vw - 32px, 446px) - 56px - 16px - 36px)"
                                                                        title={item.charaName}
                                                                    >{ item.charaName }</n-text>
                                                                    <n-text
                                                                        depth={3}
                                                                        style="text-overflow:ellipsis;overflow:hidden;max-width:calc(min(100vw - 32px, 446px) - 56px - 16px - 36px)"
                                                                        title={metadata.value!.groups[item.groupId]}
                                                                    >{ metadata.value!.groups[item.groupId] }</n-text>
                                                                </n-flex>
                                                            </n-flex>
                                                        </n-button>
                                                    ),
                                                }}
                                            </n-virtual-list>
                                        </n-flex>
                                        : <n-spin style="width:100%;margin:32px auto"></n-spin>
                                }
                            </n-tab-pane>
                        ))
                    }
                </n-tabs>
            </n-flex>
        </>,
    });
};

</script>