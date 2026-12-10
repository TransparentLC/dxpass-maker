<template>
    <n-h1 style="font-size:48px;font-weight:900;margin:0"><n-gradient-text type="success">DXPASS</n-gradient-text> 印卡机</n-h1>
    <n-flex align="center">
        <n-p depth="3" style="font-size:16px;margin:0;flex-grow:1">高度自定义的 DXPASS 生成器<br>一键生成可以用于分享和实体制作的图片</n-p>
        <n-flex>
            <n-button @click="showDescription">
                <template #icon><n-mdi :icon="mdiInformationOutline"></n-mdi></template>
                使用帮助
            </n-button>
            <n-button tag="a" href="https://github.com/TransparentLC/dxpass-maker" target="_blank">
                <template #icon><n-mdi :icon="githubIcon"></n-mdi></template>
                源代码
            </n-button>
        </n-flex>
    </n-flex>
</template>

<script setup lang="tsx">
import { useDialog } from 'naive-ui';
import { mdiInformationOutline } from '@mdi/js';
import NMdi from './mdi.vue';

const dialog = useDialog();

const githubIcon = 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

const showDescription = () => dialog.create({
    title: '使用帮助',
    icon: () => <NMdi icon={mdiInformationOutline}></NMdi>,
    contentStyle: {
        overflowY: 'auto',
        scrollbarWidth: 'none',
        maxHeight: 'calc(100vh - 32px - 36px - 32px)',
    },
    content: () => <>
        <n-h3>什么是 DXPASS</n-h3>
        <n-p>DXPASS（でらっくすパス）是舞萌日服限定的，可以在印卡机（カードメイカー）上制作的具有特殊功能的实体卡片。通常印有玩家信息、角色立绘、区域背景等元素，有提升跑图距离、解锁上位难度的谱面等等功能。</n-p>
        <n-image src={new URL('../assets/dxpass.avif', import.meta.url).href} img-props={{ style: { maxWidth: '100%' } }}></n-image>
        <n-p>实体 DXPASS 的制作已于 2026 年 9 月停止，由 maimai MAGiCAL 实装的虚拟卡片“魔法通行证（まじかるパス）”替代。</n-p>
        <n-p>使用本工具可以快速生成 DXPASS 的卡片图片，你还可以自由对卡片上的内容进行 DIY，例如<n-text strong>将音击、甚至是其他游戏提取的、或是自己绘制的背景和角色立绘</n-text>添加到卡片上。生成的图片可以用于在线分享和自行制作实体周边（打印卡片、制作亚克力、PCB 和 NFC 卡说不定也可以？！）</n-p>
        <n-h3>设定项说明</n-h3>
        <n-p><n-text strong>背景和立绘：</n-text>建议使用 768x1052 或相同比例但更清晰的图片（DXPASS 实体卡片的大小是 63x88 mm 和 3mm 半径圆角），如果不需要白墨图/镭射层可以忽略立绘的设定。</n-p>
        <n-p><n-text strong>反面图/白墨图：</n-text>可以用于制作亚克力挂件等，将没有立绘和其他元素覆盖的背景部分做成透明的。点击<n-a href={new URL('../assets/dxpass-border.png', import.meta.url).href} download>这里</n-a>可以下载刀线。</n-p>
        <n-image src={new URL('../assets/dxpass-acrylic.avif', import.meta.url).href} img-props={{ style: { maxWidth: '100%' } }}></n-image>
        <n-p><n-text tag="small" depth={3}>自制的亚克力材质的 DXPASS 效果图一例。</n-text></n-p>
        <n-p><n-text strong>镭射层：</n-text>DXPASS 实体卡片表面覆盖了有镭射效果的闪膜，此图的黑色部分即为覆盖了闪膜的位置。效果模拟图仅供参考，贴图是我自己搓的，已经尽力接近实体卡片的效果了……</n-p>
        <n-p><n-text strong>二维码内容：</n-text>可以写入各种文本内容，例如各类社交平台的账号二维码等等。可以使用<n-a href="https://cli.im/deqr" target="_blank">草料二维码</n-a>或其他工具将已有的二维码识别出来填写上去。</n-p>
        <n-p><n-text strong>中文字体：</n-text>DXPASS 制图使用的字体 SEGA_MaruGothic-DB 是日文字体，使用简体中文汉字时可能会遇到缺字或字形不符合简体中文规范的问题，因此这里使用风格接近的开源中文字体<n-a href="https://github.com/lxgw/975Yuan" target="_blank">霞鹜 975 圆体</n-a>作为后备。但是两种字体混用时仍然可能存在不协调的情况，如果你需要<n-text strong>在玩家名称和角色名称输入中文</n-text>，可以看情况决定是否禁用 SEGA_MaruGothic-DB，仅使用霞鹜 975 圆体。</n-p>
        <n-image src={new URL('../assets/fonts-comparison.webp', import.meta.url).href} img-props={{ style: { maxWidth: '100%' } }}></n-image>
        <n-p><n-text tag="small" depth={3}>左图：中日字体混用，“玩家名称”为 SEGA_MaruGothic-DB，“测试”因为缺字而使用霞鹜 975 圆体。右图：仅使用霞鹜 975 圆体。</n-text></n-p>
        <n-p><n-text strong>立绘仅作为背景蒙版：</n-text>如果背景图已经包含立绘，则可以启用这一项。启用后立绘图上的图案会被忽略，只读取不透明度作为蒙版应用到背景上。</n-p>
        <n-p><n-text strong>简化音击角色名称：</n-text>生成图片时自动将音击卡片形如“【稀有等级】角色名[称号]”的名称简化为 DXPASS 风格的“角色名（称号）”，例如：“【SR】星咲 あかり[ようこそ！奏坂へ！]”→“星咲 あかり（ようこそ！奏坂へ！）”。</n-p>
        <n-h3>关于图片加载</n-h3>
        <n-p>因为存储空间吃紧，所以背景和立绘资源使用 JPEG XL 进行了无损压缩，比无损 WebP 还可以再小一些。</n-p>
        <n-p>最新的浏览器（Firefox 158+，Chrome 155+，Safari 17+）已经<n-a href="https://caniuse.com/jpegxl" target="_blank">原生支持 JPEG XL</n-a> 了。对于不支持的浏览器我添加了 polyfill，但是解码图片可能会有点卡。</n-p>
        <n-p>如果无法正常使用，注意<n-text strong>不要使用各种 APP 内置的 webview 这种落后的浏览器</n-text>。</n-p>
        <n-h3>借物表</n-h3>
        <n-ul>
            <n-li><n-a href="https://github.com/Shio796/dx-pass-generator" target="_blank">Shio796/dx-pass-generator</n-a> 参考了绘图坐标及整理的部分素材和资源</n-li>
            <n-li><n-a href="https://github.com/lxgw/975Yuan" target="_blank">lxgw/975Yuan</n-a> 霞鹜 975 圆体，在原版字体基础上作为后备的中文字体</n-li>
            <n-li><n-a href="https://github.com/hjanuschka/jxl-rs-polyfill" target="_blank">hjanuschka/jxl-rs-polyfill</n-a> 如名称所示</n-li>
            <n-li><n-a href="https://github.com/KonghaYao/cn-font-split" target="_blank">KonghaYao/cn-font-split</n-a> Webfont 分包</n-li>
        </n-ul>
    </>,
});

</script>