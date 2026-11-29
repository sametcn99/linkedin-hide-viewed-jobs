import {
	DOM_IDS,
	JOB_ANCHOR_SELECTOR,
	JOB_CARD_CONTAINER_SELECTOR,
	JOB_CARD_SELECTOR,
	JOB_VIEW_ANCHOR_SELECTOR,
	MANAGED_JOB_ANCHOR_SELECTOR,
	SEARCH_RESULT_CARD_SELECTOR,
	VIEWED_STATE_MARKER_SELECTOR,
} from "../constants";
import type { TDetectedJobState } from "../types";
import type { KeywordMatcher } from "./KeywordMatcher";

/**
 * Handles all DOM detection logic for viewed job cards.
 */
export class DetectionService {
	private readonly matcher: KeywordMatcher;

	constructor(matcher: KeywordMatcher) {
		this.matcher = matcher;
	}

	/** Collect all job card elements on the page */
	getJobCards(): HTMLElement[] {
		const collected = this.getPrimaryJobCards();

		// Some layouts expose only the legacy card container selectors.
		if (collected.length === 0) {
			document
				.querySelectorAll<HTMLAnchorElement>(JOB_VIEW_ANCHOR_SELECTOR)
				.forEach((anchor) => {
					const card = this.resolveJobCard(anchor);
					if (card) collected.push(card);
				});
		}

		return DetectionService.collapseToTopmostCards(collected);
	}

	/**
	 * Collect candidate cards for custom-keyword matching, independent of
	 * viewed/applied state. Includes primary job cards plus cards resolvable
	 * from job anchors (e.g. discovery/recommended modules) so keyword
	 * highlighting works even when a card was never viewed or applied to.
	 */
	getKeywordCandidateCards(): HTMLElement[] {
		const collected = this.getPrimaryJobCards();

		this.getPotentialViewedAnchors().forEach((anchor) => {
			const card = this.resolveJobCard(anchor);
			if (card) collected.push(card);
		});

		return DetectionService.collapseToTopmostCards(collected);
	}

	/** Find cards that are marked as viewed via marker selectors */
	getDetectedCardsFromMarkers(): Map<HTMLElement, TDetectedJobState> {
		const detectedCards = new Map<HTMLElement, TDetectedJobState>();
		document
			.querySelectorAll<HTMLElement>(VIEWED_STATE_MARKER_SELECTOR)
			.forEach((node) => {
				if (!this.isElementVisible(node)) return;
				const state = this.matcher.getDetectedStateFromElement(node);
				if (!state) return;
				const card = this.resolveJobCard(node);
				if (card) this.setDetectedState(detectedCards, card, state);
			});
		return detectedCards;
	}

	/** Full card-level scan for viewed status */
	getDetectedJobState(card: HTMLElement): TDetectedJobState | null {
		const classState = this.matcher.getDetectedStateFromText(
			card.className || "",
		);
		if (classState) return classState;

		const cardState = this.matcher.getDetectedStateFromElement(card);
		if (cardState) return cardState;

		const infoItems = card.querySelectorAll<HTMLElement>("ul li");
		for (let i = 0; i < infoItems.length; i++) {
			if (!this.isElementVisible(infoItems[i])) continue;
			const state = this.matcher.getDetectedStateFromElement(infoItems[i]);
			if (state) {
				return state;
			}
		}

		const descendantState = this.cardContainsDetectedStateInDescendants(
			card,
			"[aria-label], [title], span, small, div, p, time",
			100,
		);
		if (descendantState) {
			return descendantState;
		}

		if (
			card.matches(
				'li.discovery-templates-entity-item, li[class*="discovery-templates-entity-item"]',
			)
		) {
			return this.cardContainsDetectedStateInDescendants(card, "*", 140);
		}

		return null;
	}

	/** Detect viewed state from links belonging to a recognized job card. */
	getDetectedCardsFromAnchors(): Map<HTMLElement, TDetectedJobState> {
		const detectedCards = new Map<HTMLElement, TDetectedJobState>();

		this.getPotentialViewedAnchors().forEach((node) => {
			const card = this.resolveJobCard(node);
			if (!card) return;
			const state = this.getDetectedAnchorState(node, card);
			if (state) this.setDetectedState(detectedCards, card, state);
		});

		return detectedCards;
	}

	restoreHiddenAnchors(): void {
		document
			.querySelectorAll<HTMLElement>(MANAGED_JOB_ANCHOR_SELECTOR)
			.forEach((node) => {
				node.classList.remove(DOM_IDS.HIDDEN_CLASS);
				node.removeAttribute("data-lhvj-hidden-anchor");
			});
	}

	applyVisibility(card: HTMLElement, shouldHide: boolean): void {
		if (shouldHide) {
			card.classList.add(DOM_IDS.HIDDEN_CLASS);
			card.setAttribute("data-lhvj-hidden", "1");
		} else {
			card.classList.remove(DOM_IDS.HIDDEN_CLASS);
			card.removeAttribute("data-lhvj-hidden");
		}
	}

	applyDetectedHighlight(
		card: HTMLElement,
		state: TDetectedJobState | null,
	): void {
		const { VIEWED_HIGHLIGHT_CLASS, APPLIED_HIGHLIGHT_CLASS } = DOM_IDS;

		card.classList.remove(VIEWED_HIGHLIGHT_CLASS, APPLIED_HIGHLIGHT_CLASS);
		card.removeAttribute("data-lhvj-viewed");
		card.removeAttribute("data-lhvj-applied");

		if (state === "viewed") {
			card.classList.add(VIEWED_HIGHLIGHT_CLASS);
			card.setAttribute("data-lhvj-viewed", "1");
			return;
		}

		if (state === "applied") {
			card.classList.add(APPLIED_HIGHLIGHT_CLASS);
			card.setAttribute("data-lhvj-applied", "1");
		}
	}

	getActiveCards(cards: Iterable<HTMLElement>): Set<HTMLElement> {
		const activeCards = new Set<HTMLElement>();
		const activeJobId = this.getPageCurrentJobId() ?? this.getPagePathJobId();

		if (!activeJobId) {
			return activeCards;
		}

		for (const card of cards) {
			if (this.cardContainsMatchingCurrentJobId(card, activeJobId)) {
				activeCards.add(card);
			}
		}

		return activeCards;
	}

	/**
	 * Fallback active-id source: extract the numeric job id from
	 * `/jobs/view/<id>/...` paths so pages where the script is opened
	 * directly on a job URL (without `?currentJobId=`) still highlight
	 * the matching list card when one is visible.
	 */
	private getPagePathJobId(): string | null {
		const match = this.getPageLocation().pathname.match(/^\/jobs\/view\/(\d+)/);
		if (!match) return null;
		return match[1];
	}

	applyActiveHighlight(card: HTMLElement, isActive: boolean): void {
		if (isActive) {
			// Active state takes precedence over viewed/applied: strip those
			// highlights so only the active color is visible on the card and
			// the DOM is not carrying a stale viewed/applied pair.
			card.classList.remove(
				DOM_IDS.VIEWED_HIGHLIGHT_CLASS,
				DOM_IDS.APPLIED_HIGHLIGHT_CLASS,
			);
			card.removeAttribute("data-lhvj-viewed");
			card.removeAttribute("data-lhvj-applied");
			card.classList.add(DOM_IDS.ACTIVE_HIGHLIGHT_CLASS);
			card.setAttribute("data-lhvj-active", "1");
			return;
		}

		card.classList.remove(DOM_IDS.ACTIVE_HIGHLIGHT_CLASS);
		card.removeAttribute("data-lhvj-active");
	}

	applyKeywordHighlight(card: HTMLElement, isKeywordMatched: boolean): void {
		if (isKeywordMatched) {
			card.classList.add(DOM_IDS.KEYWORD_HIGHLIGHT_CLASS);
			card.setAttribute("data-lhvj-keyword", "1");
			return;
		}

		card.classList.remove(DOM_IDS.KEYWORD_HIGHLIGHT_CLASS);
		card.removeAttribute("data-lhvj-keyword");
	}

	isJobsPage(): boolean {
		return this.isJobsPath(this.getPageLocation().pathname);
	}

	isElementVisible(el: HTMLElement): boolean {
		if (el.hasAttribute("hidden")) return false;
		if (el.getAttribute("aria-hidden") === "true") return false;

		const style = window.getComputedStyle(el);
		if (style.display === "none" || style.visibility === "hidden") return false;
		if (parseFloat(style.opacity) === 0 && !el.hasAttribute("data-lhvj-hidden"))
			return false;

		try {
			const rects = el.getClientRects();
			if (rects && rects.length === 0) return false;
		} catch {
			// Conservatively assume visible
		}

		return true;
	}

	// ── Private helpers ──────────────────────────────────────────────────
	private getPrimaryJobCards(): HTMLElement[] {
		return Array.from(
			document.querySelectorAll<HTMLElement>(JOB_CARD_SELECTOR),
		);
	}

	private resolveJobCard(node: HTMLElement): HTMLElement | null {
		const card = this.findTopmostAncestor(node, JOB_CARD_SELECTOR);
		if (card) return card;

		const container = this.findTopmostAncestor(
			node,
			JOB_CARD_CONTAINER_SELECTOR,
		);
		if (container) return container;

		return node.closest<HTMLElement>(SEARCH_RESULT_CARD_SELECTOR);
	}

	/**
	 * Walk up the DOM from `node` and return the highest ancestor (including
	 * the node itself) that matches `selector`. Returns `null` if no match.
	 */
	private findTopmostAncestor(
		node: HTMLElement,
		selector: string,
	): HTMLElement | null {
		let current: HTMLElement | null = node;
		let found: HTMLElement | null = null;
		while (current) {
			if (current.matches(selector)) {
				found = current;
			}
			current = current.parentElement;
		}
		return found;
	}

	/**
	 * Reduce a list of (possibly nested) elements to the topmost representatives.
	 *
	 * For each pair (a, b), if `a` contains `b`, `b` is removed from the result.
	 * The remaining set is the smallest set of elements where no element is a
	 * descendant of another. This guarantees every job posting contributes at
	 * most one canonical card per detection layer.
	 *
	 * Implemented as document-order single pass for O(n log n) total cost
	 * (sort by document position, then keep only elements that are not
	 * descendants of an already-kept element).
	 */
	private static collapseToTopmostCards(nodes: HTMLElement[]): HTMLElement[] {
		if (nodes.length <= 1) return nodes.slice();

		// Deduplicate identical references first.
		const unique: HTMLElement[] = [];
		const seen = new WeakSet<HTMLElement>();
		for (const node of nodes) {
			if (seen.has(node)) continue;
			seen.add(node);
			unique.push(node);
		}

		if (unique.length <= 1) return unique;

		// Sort by document order; ties broken by depth-descending so the outer
		// element precedes the inner.
		const sorted = unique.slice().sort((a, b) => {
			const pos = a.compareDocumentPosition(b);
			if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
			if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
			// Same node: never reached (WeakSet dedup). Sibling case: keep order.
			return 0;
		});

		const topmost: HTMLElement[] = [];
		for (const node of sorted) {
			let contained = false;
			for (const kept of topmost) {
				if (kept.contains(node)) {
					contained = true;
					break;
				}
			}
			if (!contained) topmost.push(node);
		}
		return topmost;
	}

	private isJobsRootPath(pathname: string): boolean {
		return pathname === "/jobs" || pathname === "/jobs/";
	}

	private isJobsSubPath(pathname: string): boolean {
		return pathname.startsWith("/jobs/");
	}

	private isJobsPath(pathname: string): boolean {
		return (
			this.isJobsRootPath(pathname) ||
			this.isJobsSubPath(pathname) ||
			pathname.includes("/jobs")
		);
	}

	/**
	 * LinkedIn's new Jobs shell renders the classic `/jobs/search` application
	 * inside a same-origin `/preload` iframe. In that frame `location.pathname`
	 * remains `/preload`, while the user-visible route lives on the top window.
	 * Prefer that route when it is accessible so the iframe runtime can detect
	 * that its document belongs to a Jobs page.
	 */
	private getPageLocation(): Location {
		try {
			const topLocation = window.top?.location;
			if (topLocation && this.isJobsPath(topLocation.pathname)) {
				return topLocation;
			}
		} catch {
			// A cross-origin frame cannot read its top window; use its own URL.
		}

		return location;
	}

	private getPotentialViewedAnchors(): HTMLElement[] {
		return Array.from(
			document.querySelectorAll<HTMLElement>(JOB_ANCHOR_SELECTOR),
		);
	}

	private getDetectedAnchorState(
		anchor: HTMLElement,
		scope: HTMLElement,
	): TDetectedJobState | null {
		if (!this.isElementVisible(anchor)) return null;
		const anchorState = this.matcher.getDetectedStateFromElement(anchor);
		if (anchorState) return anchorState;

		const descendants = anchor.querySelectorAll<HTMLElement>(
			"[aria-label], [title]",
		);
		for (let i = 0; i < descendants.length; i++) {
			if (!this.isElementVisible(descendants[i])) continue;
			const descendantState = this.matcher.getDetectedStateFromElement(
				descendants[i],
			);
			if (descendantState) {
				return descendantState;
			}
		}

		return this.getDetectedStateInScope(scope);
	}

	private getDetectedStateInScope(
		scope: HTMLElement,
	): TDetectedJobState | null {
		const markerState = this.cardContainsDetectedStateInDescendants(
			scope,
			VIEWED_STATE_MARKER_SELECTOR,
			24,
		);
		if (markerState) return markerState;
		return this.cardContainsDetectedStateInDescendants(
			scope,
			"[aria-label], [title], span, small, p, time, li",
			80,
		);
	}

	private cardContainsDetectedStateInDescendants(
		card: HTMLElement,
		selector: string,
		maxNodes: number,
	): TDetectedJobState | null {
		const nodes = card.querySelectorAll<HTMLElement>(selector);
		const limit = Math.min(nodes.length, maxNodes);
		let viewedFound = false;
		for (let i = 0; i < limit; i++) {
			if (!this.isElementVisible(nodes[i])) continue;
			const state = this.matcher.getDetectedStateFromElement(nodes[i]);
			if (state === "applied") return "applied";
			if (state === "viewed") viewedFound = true;
		}
		return viewedFound ? "viewed" : null;
	}

	private setDetectedState(
		map: Map<HTMLElement, TDetectedJobState>,
		card: HTMLElement,
		state: TDetectedJobState,
	): void {
		const previous = map.get(card);
		if (previous === "applied") return;
		if (state === "applied" || !previous) {
			map.set(card, state);
		}
	}

	private getPageCurrentJobId(): string | null {
		const currentJobId = new URLSearchParams(this.getPageLocation().search).get(
			"currentJobId",
		);
		if (!currentJobId || !/^\d+$/.test(currentJobId)) {
			return null;
		}

		return currentJobId;
	}

	private cardContainsMatchingCurrentJobId(
		card: HTMLElement,
		activeJobId: string,
	): boolean {
		const anchors = card.matches("a[href]")
			? [card as HTMLAnchorElement]
			: Array.from(card.querySelectorAll<HTMLAnchorElement>("a[href]"));

		for (let i = 0; i < anchors.length; i++) {
			if (this.hrefMatchesCurrentJobId(anchors[i].href, activeJobId)) {
				return true;
			}
		}

		// New LinkedIn search-results UI: list cards are a `role="button"`
		// div with a `componentkey="job-card-component-ref-<id>"` attribute
		// and may not contain any <a href="..."> at all. Match the active
		// job id directly against that componentkey.
		const componentKey = card.getAttribute("componentkey");
		if (componentKey) {
			const idMatch = componentKey.match(/job-card-component-ref-(\d+)/);
			if (idMatch && idMatch[1] === activeJobId) {
				return true;
			}
		}

		// Walk up the DOM: the active card may not be the canonical topmost
		// element passed in (e.g. an inner <div> while the canonical outer
		// wraps it). Check ancestors for a componentkey match too.
		let ancestor: HTMLElement | null = card.parentElement;
		while (ancestor) {
			const ancestorKey = ancestor.getAttribute("componentkey");
			if (ancestorKey) {
				const idMatch = ancestorKey.match(/job-card-component-ref-(\d+)/);
				if (idMatch && idMatch[1] === activeJobId) {
					return true;
				}
			}
			ancestor = ancestor.parentElement;
		}

		return false;
	}

	private hrefMatchesCurrentJobId(
		href: string | null,
		activeJobId: string,
	): boolean {
		if (!href) return false;

		try {
			const url = new URL(href, location.origin);
			if (url.searchParams.get("currentJobId") === activeJobId) {
				return true;
			}

			// New LinkedIn search-results UI: list-card anchors use the
			// `/jobs/view/<id>/` path segment instead of carrying a
			// `currentJobId` query param. Match on the path segment so that
			// opening a job in the side panel correctly highlights the active
			// card in the left list.
			const jobViewMatch = url.pathname.match(/\/jobs\/view\/(\d+)/);
			if (jobViewMatch && jobViewMatch[1] === activeJobId) {
				return true;
			}

			return false;
		} catch {
			return false;
		}
	}
}
