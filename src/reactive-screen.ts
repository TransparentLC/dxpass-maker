import { reactive } from 'vue';

const screen = reactive({
    width: 0,
    height: 0,
});

const setScreen = () => {
    screen.width = innerWidth;
    screen.height = innerHeight;
};

setScreen();
addEventListener('resize', setScreen);

export default screen;
