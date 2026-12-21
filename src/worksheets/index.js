// Automatically imports every .js file inside src/worksheets/ subdirectories
const modules = import.meta.glob('./*/*.js', { eager: true });

export const WORKSHEET_MAP = {};
export const ALL_WORKSHEETS = [];

for (const path in modules) {
    const mod = modules[path];
    // Grab the first exported config object from each file (e.g., export const pub523_ws2 = ...)
    const config = Object.values(mod).find((val) => val && val.pub && val.ws);

    if (config) {
        const key = `${config.pub}/${config.ws}`;
        WORKSHEET_MAP[key] = config;
        ALL_WORKSHEETS.push(config);
    }
}

export function getWorksheet(pub, ws) {
    return WORKSHEET_MAP[`${pub}/${ws}`] || null;
}

export function getNavTree() {
    const grouped = {};

    for (const sheet of ALL_WORKSHEETS) {
        if (!grouped[sheet.pub]) {
            grouped[sheet.pub] = {
                pub: sheet.pub,
                pubTitle: sheet.pubTitle,
                items: [],
            };
        }
        grouped[sheet.pub].items.push(sheet);
    }

    return Object.values(grouped);
}

