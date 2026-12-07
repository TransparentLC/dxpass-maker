<template>
    <n-config-provider
        :locale="zhCN"
        :date-locale="dateZhCN"
        :theme="theme"
        :theme-overrides="themeOverrides"
    >
        <n-message-provider>
            <n-dialog-provider>
                <n-space vertical size="large">
                    <n-layout position="absolute">
                        <n-layout-content style="margin:0 auto;max-width:1280px">
                            <n-flex justify="center" :wrap="reactiveScreen.width < 800">
                                <div style="padding:12px;max-width:540px">
                                    <dxpass-header></dxpass-header>
                                    <n-divider></n-divider>
                                    <dxpass-preview></dxpass-preview>
                                </div>
                                <dxpass-editor
                                    style="max-width:540px;overflow-y:auto;scrollbar-width:none;padding:12px;box-sizing:border-box;flex-grow:1"
                                    :style="{ maxHeight: reactiveScreen.width >= 800 ? '100vh' : undefined }"
                                ></dxpass-editor>
                            </n-flex>
                        </n-layout-content>
                    </n-layout>
                </n-space>
            </n-dialog-provider>
        </n-message-provider>
    </n-config-provider>
</template>

<script setup lang="tsx">
import {
    darkTheme,
    dateZhCN,
    type GlobalThemeOverrides,
    lightTheme,
    useOsTheme,
    zhCN,
} from 'naive-ui';
import { computed } from 'vue';
import dxpassEditor from './components/editor.vue';
import dxpassPreview from './components/preview.vue';
import dxpassHeader from './components/header.vue';
import reactiveScreen from './reactive-screen';

const osTheme = useOsTheme();
const theme = computed(() =>
    osTheme.value === 'light' ? lightTheme : darkTheme,
);

const themeOverrides: GlobalThemeOverrides = {
    common: {
        fontFamilyMono:
            'v-mono, SFMono-Regular, Menlo, "Cascadia Code", Consolas, Courier, monospace',
        fontWeightStrong: 'bold',
        // primaryColor: '#0cf',
        // primaryColorHover: '#1df',
        // primaryColorPressed: '#0be',
        // primaryColorSuppl: '#1df',
    },
};

</script>

<style>
.chessboard-background-light, .chessboard-background-dark {
    animation: 3s linear infinite chessboard-background-move;
    background-repeat: repeat;
}

.chessboard-background-light {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cdefs%3E%3Cpattern id='a' width='24' height='24' patternUnits='userSpaceOnUse'%3E%3Crect width='12' height='12' fill='%23ccccccff' rx='0'/%3E%3Crect width='12' height='12' x='12' fill='%23ffffffff' rx='0'/%3E%3Crect width='12' height='12' x='12' y='12' fill='%23ccccccff' rx='0'/%3E%3Crect width='12' height='12' y='12' fill='%23ffffffff' rx='0'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23a)'/%3E%3C/svg%3E");
}
.chessboard-background-dark {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cdefs%3E%3Cpattern id='a' width='24' height='24' patternUnits='userSpaceOnUse'%3E%3Crect width='12' height='12' fill='%23666666ff' rx='0'/%3E%3Crect width='12' height='12' x='12' fill='%23333333ff' rx='0'/%3E%3Crect width='12' height='12' x='12' y='12' fill='%23666666ff' rx='0'/%3E%3Crect width='12' height='12' y='12' fill='%23333333ff' rx='0'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23a)'/%3E%3C/svg%3E");
}

@keyframes chessboard-background-move {
    from {
        background-position: 0 0;
    }
    to {
        background-position: 24px 24px;
    }
}

.force-visibility {
    visibility: visible !important;
}
</style>