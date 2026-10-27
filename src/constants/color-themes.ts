export const COLOR_THEMES = [
	{ id: "default", label: "Default" },
	{ id: "safety-orange", label: "Safety Orange" },
	{ id: "blue-washed", label: "Blue Washed" },
	{ id: "rainbow", label: "Rainbow", chromeScheme: "light" },
	{ id: "pozen-center", label: "Pozen Center" },
	{ id: "farmhouse", label: "Farmhouse" },
	{ id: "christmas", label: "Christmas" },
] as const;

export type ColorTheme = (typeof COLOR_THEMES)[number]["id"];

export function isColorTheme(value: string | null | undefined): value is ColorTheme {
	return COLOR_THEMES.some((theme) => theme.id === value);
}

export const LIGHT_CHROME_COLOR_THEMES: string[] = COLOR_THEMES.filter((theme) => "chromeScheme" in theme && theme.chromeScheme === "light").map((theme) => theme.id);

export function syncChromeScheme(root: HTMLElement) {
	if (LIGHT_CHROME_COLOR_THEMES.includes(root.dataset.colorTheme ?? "")) root.dataset.chromeScheme = "light";
	else delete root.dataset.chromeScheme;
}
