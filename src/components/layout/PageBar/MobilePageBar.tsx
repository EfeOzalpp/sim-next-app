"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import clsx from "clsx";
import { usePageChrome } from "@/components/layout/PageChrome";
import { PageChromeSlot } from "@/components/layout/PageChrome/slots";
import { useIsMobile } from "@/components/layout/breakpoints";
import styles from "@/components/layout/PageBar/PageBar.module.css";
import chromeStyles from "@/components/layout/PageChrome/PageChrome.module.css";

export function MobilePageIdentity() {
	const { isCollapsed } = usePageChrome();

	return (
		<div className={styles.mobileCollapsedIdentity} data-mobile-page-chrome data-collapsed={isCollapsed || undefined}>
			<div className={styles.mobileIdentity}>
				<PageChromeSlot id="mobile-page-collapsed-title-slot" className={styles.mobileTitleSlot} />
				<PageChromeSlot id="mobile-page-collapsed-status-slot" className={styles.mobileStatusSlot} />
			</div>
		</div>
	);
}

export default function MobilePageBar() {
	const isMobile = useIsMobile();
	const { isCollapsed } = usePageChrome();
	const expandedRef = useRef<HTMLDivElement>(null);
	const [expandedHeight, setExpandedHeight] = useState(90);

	useLayoutEffect(() => {
		const expanded = expandedRef.current;
		if (!expanded || isCollapsed) return;
		const measure = () => setExpandedHeight(expanded.getBoundingClientRect().height);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(expanded);
		return () => observer.disconnect();
	}, [isCollapsed]);

	return (
		<div
			className={styles.mobileRoot}
			style={{ "--mobile-chrome-expanded-height": `${expandedHeight}px` } as CSSProperties}
			data-mobile-page-chrome
			data-collapsed={isCollapsed || undefined}
		>
			<div ref={expandedRef} className={styles.mobileExpanded} inert={isCollapsed || undefined}>
				<div className={styles.mobileIdentity}>
					<PageChromeSlot id="mobile-page-title-slot" className={styles.mobileTitleSlot} />
					<PageChromeSlot id="mobile-page-status-slot" className={styles.mobileStatusSlot} />
				</div>
				<PageChromeSlot id="mobile-page-actions-slot" className={clsx(styles.mobileActionsSlot, chromeStyles.compactActions)} data-button-compact />
			</div>
			{isMobile && (
				<>
					<PageChromeSlot id="mobile-page-bar-tools" className={clsx(styles.mobileCompactTools, styles.controls)} />
					<PageChromeSlot id="mobile-page-bar-actions" className={clsx(styles.mobileCompactActions, chromeStyles.compactActions)} data-button-compact />
				</>
			)}
		</div>
	);
}
