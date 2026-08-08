// nVampeta - options (armazenamento 100% local via chrome.storage.local)
const DEFAULTS = {
    enabled: true,
    intensity: 50,
    rotation: true,
    blur: true,
    audio: true,
    fakeLoading: true,
    drunkScroll: true,
    nameSwap: true,
    imageSwap: true,
    audioIntervalMin: 2,
    friendName: 'Alberto'
};

const CHECKS = ['enabled', 'rotation', 'blur', 'audio', 'fakeLoading', 'drunkScroll', 'nameSwap', 'imageSwap'];

function load() {
    chrome.storage.local.get(DEFAULTS, (cfg) => {
        CHECKS.forEach((k) => { document.getElementById(k).checked = !!cfg[k]; });
        document.getElementById('friendName').value = cfg.friendName;
        document.getElementById('audioIntervalMin').value = cfg.audioIntervalMin;
        document.getElementById('intensity').value = cfg.intensity;
        document.getElementById('intensityVal').textContent = cfg.intensity;
    });
}

function save(partial) {
    chrome.storage.local.set(partial);
}

document.addEventListener('DOMContentLoaded', () => {
    load();

    CHECKS.forEach((k) => {
        document.getElementById(k).addEventListener('change', (e) => {
            save({ [k]: e.target.checked });
        });
    });

    document.getElementById('friendName').addEventListener('change', (e) => {
        save({ friendName: e.target.value.trim() || 'Alberto' });
    });

    document.getElementById('audioIntervalMin').addEventListener('change', (e) => {
        const v = Math.max(1, parseInt(e.target.value, 10) || 2);
        e.target.value = v;
        save({ audioIntervalMin: v });
    });

    const range = document.getElementById('intensity');
    range.addEventListener('input', (e) => {
        document.getElementById('intensityVal').textContent = e.target.value;
    });
    range.addEventListener('change', (e) => {
        save({ intensity: parseInt(e.target.value, 10) });
    });

    document.getElementById('kill').addEventListener('click', () => {
        save({ enabled: false });
        document.getElementById('enabled').checked = false;
    });
});
