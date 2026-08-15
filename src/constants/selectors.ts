import { APPLIED_KEYWORDS, SAVED_KEYWORDS, VIEWED_KEYWORDS } from "./keywords";

const joinSelectors = (selectors: readonly string[]): string =>
	selectors.join(",");

const createAriaLabelSelectors = (keywords: readonly string[]): string[] =>
	keywords.map((keyword) => `[aria-label*="${keyword}"]`);

/** Stable selectors used by the normal job-card scan. */
export const JOB_CARD_SELECTOR = joinSelectors([
	"[data-occludable-job-id]",
	"li.jobs-search-results__list-item",
	"li.scaffold-layout__list-item",
	"li.discovery-templates-entity-item",
	'li[class*="discovery-templates-entity-item"]',
	"article.job-search-card",
	"div.job-search-card",
	"div.base-card",
	"article.base-card",
	"li.jobs-collections-module__list-item",
	"div.jobs-collections-module__list-item",
	"li.jobs-collection__list-item",
	"div.jobs-collection__list-item",
	".jobs-collections-module__job-card",
	".jobs-collections-module__job-card-container",
	'div[componentkey^="job-card-component-ref-"]',
	'div[role="button"][componentkey^="job-card"]',
	'a[componentkey][href*="/jobs/search-results/"]',
	'a[componentkey][href*="/jobs/collections/recommended/"]',
]);

/** Broad containers used only when a marker or anchor has no primary card. */
export const JOB_CARD_CONTAINER_SELECTOR = joinSelectors([
	JOB_CARD_SELECTOR,
	"[data-job-id]",
	".job-card-container",
	".job-card-list",
	".base-card",
	".job-search-card",
	'li[class*="jobs-search"]',
	'li[class*="job-card"]',
	'div[class*="job-card"]',
	'article[class*="job"]',
	'article[class*="base-card"]',
]);

/** Elements carrying a viewed, saved, or applied state signal. */
export const VIEWED_STATE_MARKER_SELECTOR = joinSelectors([
	"li.job-card-container__footer-job-state",
	'li[class*="footer-job-state"]',
	".job-card-container__footer-wrapper li",
	'[class*="job-card-footer"]',
	'[class*="job-state"]',
	"[data-jobstate]",
	'[data-viewed="true"]',
	"span.job-card-list__footer",
	'span[class*="viewed"]',
	"span[data-test-viewed-state]",
	"li.job-card-job-posting-card-wrapper__footer-item",
	...createAriaLabelSelectors([
		...VIEWED_KEYWORDS,
		...SAVED_KEYWORDS,
		...APPLIED_KEYWORDS,
	]),
]);

/** Job links that can be resolved back to a card. */
export const JOB_ANCHOR_SELECTOR = joinSelectors([
	'a[href*="/jobs/view/"]',
	'a[href*="/jobs/collections/"]',
	'a[href*="/jobs/search/"]',
	'a[href*="currentJobId="]',
	'a[href*="trk=public_jobs"]',
	"a.job-card-container__link",
	'a[data-control-name*="job"]',
	'a[class*="job-card"]',
	"a.base-card__full-link",
	"a.jobs-collection-card__link",
	"a.jobs-collections-module__link",
	'div[componentkey^="job-card"] a[href]',
	'a[href*="/jobs/search-results/"]',
]);

export const JOB_VIEW_ANCHOR_SELECTOR = 'a[href*="/jobs/view/"]';
export const MANAGED_JOB_ANCHOR_SELECTOR = 'a[data-lhvj-hidden-anchor="1"]';
export const SEARCH_RESULT_CARD_SELECTOR = 'div[componentkey^="job-card"]';
export const LIST_JOB_CONTEXT_SELECTOR = joinSelectors([
	"[data-occludable-job-id]",
	'[role="button"][componentkey^="job-card-component-ref-"]',
	".job-card-container",
	".job-card-list__item",
	".scaffold-layout__list-item",
]);
export const LANDING_JOB_CARD_SELECTOR = joinSelectors([
	'a[componentkey][href*="/jobs/search-results/"]',
	'a[componentkey][href*="/jobs/collections/recommended/"]',
]);
