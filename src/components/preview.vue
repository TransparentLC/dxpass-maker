<template>
    <n-tabs placement="left" animated v-model:value="tab">
        <n-tab-pane display-directive="show" name="front" tab="正面图">
            <div ref="container-front"></div>
        </n-tab-pane>
        <n-tab-pane display-directive="show" name="back" tab="反面图">
            <div ref="container-back"></div>
        </n-tab-pane>
        <n-tab-pane display-directive="show" name="mask" tab="白墨图">
            <div ref="container-mask"></div>
        </n-tab-pane>
        <n-tab-pane display-directive="show" name="holographic" tab="镭射层">
            <div ref="container-holographic"></div>
        </n-tab-pane>
        <n-tab-pane display-directive="show" name="composite" tab="镭射效果模拟">
            <div ref="container-composite"></div>
        </n-tab-pane>
        <template #suffix>
            <n-flex vertical>
                <n-dropdown
                    :options="[
                        { label: '刀线图', key: borderURL, extra: 'dxpass-border.png' },
                        { label: '牌背图', key: backURL, extra: 'UI_CMU_GachaScene_100000.png' },
                    ]"
                    placement="top"
                    :render-label="renderDropdownLinks"
                >
                    <n-button>
                        <template #icon><n-mdi :icon="mdiPencilRuler"></n-mdi></template>
                        设计资源
                    </n-button>
                </n-dropdown>
                <n-button type="primary" @click="save(canvas[tab])">
                    <template #icon><n-mdi :icon="mdiContentSave"></n-mdi></template>
                    保存图片
                </n-button>
            </n-flex>
        </template>
    </n-tabs>
    <n-image-preview
        v-model:show="showPreview"
        :src="showPreviewSrc"
    ></n-image-preview>
</template>

<script setup lang="tsx">
import { ref,onMounted, useTemplateRef } from 'vue';
import { mdiContentSave, mdiPencilRuler } from '@mdi/js';
import NMdi from '../components/mdi.vue';
import { canvas } from '../dxpass';
import type { DropdownOption } from 'naive-ui';

const tab = ref<keyof typeof canvas>('front');
const containerFront = useTemplateRef('container-front');
const containerBack = useTemplateRef('container-back');
const containerMask = useTemplateRef('container-mask');
const containerHolographic = useTemplateRef('container-holographic');
const containerComposite = useTemplateRef('container-composite');

const borderURL = new URL('../assets/dxpass-border.png', import.meta.url).href;
const backURL = new URL('../assets/UI_CMU_GachaScene_100000.png', import.meta.url).href;
const renderDropdownLinks = (option: DropdownOption) => <n-button
    tag="a"
    href={option.key}
    download={option.extra as string}
    ghost
    color="transparent"
    style="color:unset"
    size="small"
>{ option.label }</n-button>;

onMounted(() => {
    containerFront.value!.prepend(canvas.front);
    containerBack.value!.prepend(canvas.back);
    containerMask.value!.prepend(canvas.mask);
    containerHolographic.value!.prepend(canvas.holographic);
    containerComposite.value!.prepend(canvas.composite);
    Object.values(canvas).forEach(e => {
        e.style.maxWidth = '100%';
        e.style.maxHeight = 'calc(100vh - 216px)';
        e.style.cursor = 'zoom-in';
        e.onclick = () => preview(e);
    })
});

const showPreview = ref(false);
const showPreviewSrc = ref('');
const preview = async (c: HTMLCanvasElement) => {
    URL.revokeObjectURL(showPreviewSrc.value);
    const blob = await new Promise<Blob>(resolve => c.toBlob(blob => resolve(blob!), 'image/png'));
    const url = URL.createObjectURL(blob);
    showPreview.value = true;
    showPreviewSrc.value = url;
};

const save = async (c: HTMLCanvasElement) => {
    const blob = await new Promise<Blob>(resolve => c.toBlob(blob => resolve(blob!), 'image/png'));
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = `dxpass-${Date.now()}.png`;
    el.click();
    URL.revokeObjectURL(url);
};
</script>