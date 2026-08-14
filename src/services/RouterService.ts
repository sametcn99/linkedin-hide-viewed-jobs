import { CONFIG } from "../constants";

type RouteChangeCallback = () => void;

/**
 * Observes SPA route changes through History API, Navigation API, link clicks,
 * URL polling, and DOM mutations.
 */
export class RouterService {
	private lastUrl: string = location.href;
	private lastPathname: string = location.pathname;
	private routeCheckIntervalId: ReturnType<typeof setInterval> | null = null;
	private refreshIntervalId: ReturnType<typeof setInterval> | null = null;
	private routeRefreshBurstId: ReturnType<typeof setInterval> | null = null;
	private domObserver: MutationObserver | null = null;
	private observedBody: HTMLElement | null = null;
	private domMutationTimerId: ReturnType<typeof setTimeout> | null = null;
	private navigationEventTarget: EventTarget | null = null;
	private routeEventsStarted = false;
	private readonly locationCheckTimers = new Set<
		ReturnType<typeof setTimeout>
	>();
	private readonly delayedRefreshTimers = new Map<
		number,
		ReturnType<typeof setTimeout>
	>();

	private onRefresh: RouteChangeCallback;
	private onPathChange: RouteChangeCallback;

	constructor(
		onRefresh: RouteChangeCallback,
		onPathChange: RouteChangeCallback,
	) {
		this.onRefresh = onRefresh;
		this.onPathChange = onPathChange;
	}

	/** Start observing route and DOM changes */
	startObserving(): void {
		this.observeRouteChanges();
		this.observeDomChanges();
		this.startRefreshPolling();
	}

	/** Stop all observers and timers */
	stopAll(): void {
		this.stopDomObserver();
		this.stopRouteEvents();
		if (this.routeCheckIntervalId) {
			clearInterval(this.routeCheckIntervalId);
			this.routeCheckIntervalId = null;
		}
		if (this.refreshIntervalId) {
			clearInterval(this.refreshIntervalId);
			this.refreshIntervalId = null;
		}
		this.clearRouteRefreshBurst();
		this.delayedRefreshTimers.forEach((id) => {
			clearTimeout(id);
		});
		this.delayedRefreshTimers.clear();
		this.clearLocationChecks();
	}

	/** Queue a delayed refresh */
	queueRefresh(delayMs: number): void {
		if (this.delayedRefreshTimers.has(delayMs)) return;

		const timerId = setTimeout(() => {
			this.delayedRefreshTimers.delete(delayMs);
			this.onRefresh();
		}, delayMs);

		this.delayedRefreshTimers.set(delayMs, timerId);
	}

	/** Start rapid refresh burst after navigation */
	startRouteRefreshBurst(): void {
		let ticks = 0;
		this.clearRouteRefreshBurst();

		this.routeRefreshBurstId = setInterval(() => {
			ticks++;
			this.onRefresh();

			if (ticks >= CONFIG.ROUTE_BURST_MAX_TICKS) {
				this.clearRouteRefreshBurst();
			}
		}, CONFIG.ROUTE_BURST_INTERVAL_MS);
	}

	/** Restart DOM observer */
	restartDomObserver(): void {
		this.stopDomObserver();
		this.observeDomChanges();
	}

	// ── Private ──────────────────────────────────────────────────────────

	private observeRouteChanges(): void {
		if (this.routeEventsStarted) return;
		this.routeEventsStarted = true;

		this.wrapHistoryMethod("pushState", this.handlePossibleRouteChange);
		this.wrapHistoryMethod("replaceState", this.handlePossibleRouteChange);
		window.addEventListener("popstate", this.handlePossibleRouteChange);
		window.addEventListener("hashchange", this.handlePossibleRouteChange);
		window.addEventListener("pageshow", this.handlePossibleRouteChange);
		document.addEventListener("click", this.handleDocumentClick, true);

		this.navigationEventTarget = this.getNavigationEventTarget();
		this.navigationEventTarget?.addEventListener(
			"navigate",
			this.handleNavigationStart,
		);
		this.navigationEventTarget?.addEventListener(
			"navigatesuccess",
			this.handlePossibleRouteChange,
		);
		this.navigationEventTarget?.addEventListener(
			"currententrychange",
			this.handlePossibleRouteChange,
		);

		// LinkedIn calls the History API from the page world, while extension
		// content scripts run in an isolated world. Polling closes that boundary
		// and guarantees that every SPA URL change reaches this service.
		this.routeCheckIntervalId = setInterval(
			this.handlePossibleRouteChange,
			CONFIG.ROUTE_CHECK_INTERVAL_MS,
		);
	}

	private observeDomChanges(): void {
		this.stopDomObserver();

		this.domObserver = new MutationObserver(() => {
			if (this.domMutationTimerId) return;

			this.domMutationTimerId = setTimeout(() => {
				this.domMutationTimerId = null;
				this.handlePossibleRouteChange();
				this.onRefresh();
			}, CONFIG.MUTATION_DEBOUNCE_MS);
		});

		if (!document.body) return;

		this.domObserver.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: false,
		});
		this.observedBody = document.body;
	}

	private stopDomObserver(): void {
		if (this.domMutationTimerId) {
			clearTimeout(this.domMutationTimerId);
			this.domMutationTimerId = null;
		}
		if (this.domObserver) {
			this.domObserver.disconnect();
			this.domObserver = null;
		}
		this.observedBody = null;
	}

	private ensureCurrentBodyIsObserved(): void {
		if (document.body && document.body !== this.observedBody) {
			this.observeDomChanges();
		}
	}

	private startRefreshPolling(): void {
		if (this.refreshIntervalId) return;
		this.refreshIntervalId = setInterval(
			this.onRefresh,
			CONFIG.POLL_INTERVAL_MS,
		);
	}

	private clearRouteRefreshBurst(): void {
		if (this.routeRefreshBurstId) {
			clearInterval(this.routeRefreshBurstId);
			this.routeRefreshBurstId = null;
		}
	}

	private readonly handlePossibleRouteChange = (): void => {
		this.onLocationMaybeChanged();
		this.ensureCurrentBodyIsObserved();
	};

	private readonly handleNavigationStart = (): void => {
		this.scheduleLocationChecks();
	};

	private readonly handleDocumentClick = (event: MouseEvent): void => {
		if (
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey ||
			!(event.target instanceof Element)
		) {
			return;
		}

		const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
		if (!anchor || (anchor.target && anchor.target !== "_self")) return;

		try {
			const targetUrl = new URL(anchor.href, location.href);
			if (
				targetUrl.origin !== location.origin ||
				targetUrl.href === location.href
			) {
				return;
			}
			this.scheduleLocationChecks();
		} catch {
			// Ignore malformed and non-HTTP(S) links.
		}
	};

	private scheduleLocationChecks(): void {
		this.clearLocationChecks();
		for (const delayMs of [0, 100, 300, 700, 1500]) {
			const timerId = setTimeout(() => {
				this.locationCheckTimers.delete(timerId);
				this.handlePossibleRouteChange();
			}, delayMs);
			this.locationCheckTimers.add(timerId);
		}
	}

	private clearLocationChecks(): void {
		this.locationCheckTimers.forEach((timerId) => {
			clearTimeout(timerId);
		});
		this.locationCheckTimers.clear();
	}

	private getNavigationEventTarget(): EventTarget | null {
		return (window as Window & { navigation?: EventTarget }).navigation ?? null;
	}

	private stopRouteEvents(): void {
		if (!this.routeEventsStarted) return;
		this.routeEventsStarted = false;
		window.removeEventListener("popstate", this.handlePossibleRouteChange);
		window.removeEventListener("hashchange", this.handlePossibleRouteChange);
		window.removeEventListener("pageshow", this.handlePossibleRouteChange);
		document.removeEventListener("click", this.handleDocumentClick, true);
		this.navigationEventTarget?.removeEventListener(
			"navigate",
			this.handleNavigationStart,
		);
		this.navigationEventTarget?.removeEventListener(
			"navigatesuccess",
			this.handlePossibleRouteChange,
		);
		this.navigationEventTarget?.removeEventListener(
			"currententrychange",
			this.handlePossibleRouteChange,
		);
		this.navigationEventTarget = null;
	}

	private onLocationMaybeChanged(): void {
		const currentUrl = location.href;
		const currentPathname = location.pathname;
		if (currentUrl === this.lastUrl) return;

		this.lastUrl = currentUrl;
		const pathChanged = currentPathname !== this.lastPathname;
		this.startRouteRefreshBurst();

		if (pathChanged) {
			this.lastPathname = currentPathname;
			this.onPathChange();
			return;
		}

		this.onRefresh();
		this.queueRefresh(120);
		this.queueRefresh(420);
	}

	private wrapHistoryMethod(
		methodName: "pushState" | "replaceState",
		callback: () => void,
	): void {
		const original = history[methodName];
		if (typeof original !== "function") return;

		history[methodName] = function (
			this: History,
			...args: Parameters<typeof original>
		) {
			const result = original.apply(this, args);
			callback();
			return result;
		};
	}
}
