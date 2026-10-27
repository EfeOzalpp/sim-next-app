"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { EngineHost } from "@/scene-canvas/EngineHost";

// Color themes whose background is the live "sim" canvas scene instead of a photo.
const CANVAS_COLOR_THEMES = new Set(["christmas"]);

function readColorTheme() {
	return document.documentElement.dataset.colorTheme ?? "";
}

function subscribe(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-color-theme"] });
	return () => observer.disconnect();
}

// Fixed full-viewport scene behind the app shell. /canvas-preview mounts its own copy into the same root.
export default function ThemeCanvas() {
	const colorTheme = useSyncExternalStore(subscribe, readColorTheme, () => "");
	const pathname = usePathname();
	if (!CANVAS_COLOR_THEMES.has(colorTheme) || pathname === "/canvas-preview") return null;

	return (
		<div id="sim-canvas-root" aria-hidden className="pointer-events-none fixed inset-0 -z-10 print:hidden">
			<EngineHost id="sim" />
		</div>
	);
}
