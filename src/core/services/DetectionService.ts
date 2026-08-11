import type { TDetectedJobState } from '../types'
import {
  CARD_SELECTOR_JOINED,
  MARKER_SELECTOR_JOINED,
  ANCHOR_SELECTOR_JOINED,
  EXTENDED_CARD_SELECTOR,
  DOM_IDS
} from '../constants'
import { KeywordMatcher } from './KeywordMatcher'
import { IAnchorDetectionResult } from '../interfaces/IAnchorDetectionResult'

/**
 * Handles all DOM detection logic for viewed job cards.
 */
export class DetectionService {
  private readonly matcher: KeywordMatcher

  constructor(matcher: KeywordMatcher) {
    this.matcher = matcher
  }

  /** Collect all job card elements on the page */
  getJobCards(): HTMLElement[] {
    const collected: HTMLElement[] = []
    document.querySelectorAll<HTMLElement>(CARD_SELECTOR_JOINED).forEach((node) => {
      collected.push(node)
    })

    // Fallback: pages like the bare `/jobs/` landing feed render each
    // job tile as a single <a> whose only stable hook is the
    // `componentkey` attribute on an interior <div>. When the canonical
    // selectors returned nothing, walk each `/jobs/view/<id>` anchor to
    // its first enclosing block-level container so those tiles still
    // get highlighted.
    if (collected.length === 0) {
      document.querySelectorAll<HTMLAnchorElement>('a[href*="/jobs/view/"]').forEach((anchor) => {
        if (!this.isInsideListCard(anchor)) return
        const card = this.findListCardContainerForAnchor(anchor)
        if (card && !collected.includes(card)) collected.push(card)
      })
    }

    return DetectionService.collapseToTopmostCards(collected)
  }

  /**
   * Walk up from a `/jobs/view/<id>` anchor to the smallest block-level
   * container that frames it, preferring a matched CARD_SELECTOR_JOINED
   * ancestor if present. Used by the `/jobs/` landing-page fallback where
   * the design has no stable `data-occludable-job-id` or outer `role`
   * marker.
   */
  private findListCardContainerForAnchor(anchor: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = anchor.parentElement
    let best: HTMLElement = anchor
    while (current) {
      if (current.matches(CARD_SELECTOR_JOINED)) {
        return this.findTopmostMatch(current, CARD_SELECTOR_JOINED) ?? current
      }

      best = current
      current = current.parentElement
    }
    return best
  }

  /**
   * Collect candidate cards for custom-keyword matching, independent of
   * viewed/applied state. Includes primary job cards plus cards resolvable
   * from job anchors (e.g. discovery/recommended modules) so keyword
   * highlighting works even when a card was never viewed or applied to.
   */
  getKeywordCandidateCards(): HTMLElement[] {
    const collected: HTMLElement[] = []
    document.querySelectorAll<HTMLElement>(CARD_SELECTOR_JOINED).forEach((node) => {
      collected.push(node)
    })

    this.getPotentialViewedAnchors().forEach((anchor) => {
      const card = this.getCardFromAnchor(anchor)
      if (card) collected.push(card)
    })

    return DetectionService.collapseToTopmostCards(collected)
  }

  /** Find cards that are marked as viewed via marker selectors */
  getDetectedCardsFromMarkers(): Map<HTMLElement, TDetectedJobState> {
    const detectedCards = new Map<HTMLElement, TDetectedJobState>()
    document.querySelectorAll<HTMLElement>(MARKER_SELECTOR_JOINED).forEach((node) => {
      if (!this.isElementVisible(node)) return
      const state = this.matcher.getDetectedStateFromElement(node)
      if (!state) return
      const card = this.pickCanonicalCard(this.getCardFromNode(node))
      if (card) this.setDetectedState(detectedCards, card, state)
    })
    return detectedCards
  }

  /** Full card-level scan for viewed status */
  getDetectedJobState(card: HTMLElement): TDetectedJobState | null {
    const classState = this.matcher.getDetectedStateFromText(card.className || '')
    if (classState) return classState

    const cardState = this.matcher.getDetectedStateFromElement(card)
    if (cardState) return cardState

    const infoItems = card.querySelectorAll<HTMLElement>('ul li')
    for (let i = 0; i < infoItems.length; i++) {
      if (!this.isElementVisible(infoItems[i])) continue
      const state = this.matcher.getDetectedStateFromElement(infoItems[i])
      if (state) {
        return state
      }
    }

    const descendantState = this.cardContainsDetectedStateInDescendants(
      card,
      '[aria-label], [title], span, small, div, p, time',
      100
    )
    if (descendantState) {
      return descendantState
    }

    if (
      card.matches(
        'li.discovery-templates-entity-item, li[class*="discovery-templates-entity-item"]'
      )
    ) {
      return this.cardContainsDetectedStateInDescendants(card, '*', 140)
    }

    return null
  }

  /** Anchor-based detection for viewed jobs */
  refreshDetectedAnchors(showHidden: boolean): IAnchorDetectionResult {
    let detectedAnchorCount = 0
    const detectedAnchorCards = new Map<HTMLElement, TDetectedJobState>()

    if (!this.shouldUseAnchorDetection()) {
      this.restoreHiddenAnchors()
      return { detectedAnchorCount, detectedAnchorCards }
    }

    this.getPotentialViewedAnchors().forEach((node) => {
      const card = this.pickCanonicalCard(this.getCardFromAnchor(node))
      const scope = card || node.closest<HTMLElement>('li, article, div') || node
      const hiddenByScript = node.getAttribute('data-lhvj-hidden-anchor') === '1'
      const detectedState =
        hiddenByScript && showHidden ? 'viewed' : this.getDetectedAnchorState(node, scope)

      if (detectedState) {
        detectedAnchorCount++
        if (card) {
          this.setDetectedState(detectedAnchorCards, card, detectedState)
          this.applyVisibility(card, showHidden)
          this.applyDetectedHighlight(card, showHidden ? null : detectedState)
        }
      }

      if (detectedState || hiddenByScript) {
        this.applyAnchorVisibility(node, !!detectedState && showHidden)
      }
    })

    return { detectedAnchorCount, detectedAnchorCards }
  }

  /** Fallback marker-based detection */
  refreshDetectedCardsFallback(showHidden: boolean): Map<HTMLElement, TDetectedJobState> {
    const detectedCards = new Map<HTMLElement, TDetectedJobState>()
    if (!this.isJobsPage()) return detectedCards

    document.querySelectorAll<HTMLElement>(MARKER_SELECTOR_JOINED).forEach((node) => {
      if (!this.isElementVisible(node)) return
      const state = this.matcher.getDetectedStateFromElement(node)
      if (!state) return
      const card = this.pickCanonicalCard(this.getCardFromViewedMarker(node), true)
      if (!card) return

      this.setDetectedState(detectedCards, card, state)
      this.applyVisibility(card, showHidden)
      this.applyDetectedHighlight(card, showHidden ? null : state)
    })

    return detectedCards
  }

  applyVisibility(card: HTMLElement, shouldHide: boolean): void {
    if (shouldHide) {
      card.classList.add(DOM_IDS.HIDDEN_CLASS)
      card.setAttribute('data-lhvj-hidden', '1')
    } else {
      card.classList.remove(DOM_IDS.HIDDEN_CLASS)
      card.removeAttribute('data-lhvj-hidden')
    }
  }

  applyDetectedHighlight(card: HTMLElement, state: TDetectedJobState | null): void {
    const { VIEWED_HIGHLIGHT_CLASS, APPLIED_HIGHLIGHT_CLASS } = DOM_IDS

    card.classList.remove(VIEWED_HIGHLIGHT_CLASS, APPLIED_HIGHLIGHT_CLASS)
    card.removeAttribute('data-lhvj-viewed')
    card.removeAttribute('data-lhvj-applied')

    if (state === 'viewed') {
      card.classList.add(VIEWED_HIGHLIGHT_CLASS)
      card.setAttribute('data-lhvj-viewed', '1')
      return
    }

    if (state === 'applied') {
      card.classList.add(APPLIED_HIGHLIGHT_CLASS)
      card.setAttribute('data-lhvj-applied', '1')
    }
  }

  getActiveCards(cards: Iterable<HTMLElement>): Set<HTMLElement> {
    const activeCards = new Set<HTMLElement>()
    const activeJobId = this.getPageCurrentJobId() ?? this.getPagePathJobId()

    if (!activeJobId) {
      return activeCards
    }

    for (const card of cards) {
      if (this.cardContainsMatchingCurrentJobId(card, activeJobId)) {
        activeCards.add(card)
      }
    }

    return activeCards
  }

  /**
   * Fallback active-id source: extract the numeric job id from
   * `/jobs/view/<id>/...` paths so pages where the script is opened
   * directly on a job URL (without `?currentJobId=`) still highlight
   * the matching list card when one is visible.
   */
  private getPagePathJobId(): string | null {
    const match = location.pathname.match(/^\/jobs\/view\/(\d+)/)
    if (!match) return null
    return match[1]
  }

  applyActiveHighlight(card: HTMLElement, isActive: boolean): void {
    if (isActive) {
      // Active state takes precedence over viewed/applied: strip those
      // highlights so only the active color is visible on the card and
      // the DOM is not carrying a stale viewed/applied pair.
      card.classList.remove(DOM_IDS.VIEWED_HIGHLIGHT_CLASS, DOM_IDS.APPLIED_HIGHLIGHT_CLASS)
      card.removeAttribute('data-lhvj-viewed')
      card.removeAttribute('data-lhvj-applied')
      card.classList.add(DOM_IDS.ACTIVE_HIGHLIGHT_CLASS)
      card.setAttribute('data-lhvj-active', '1')
      return
    }

    card.classList.remove(DOM_IDS.ACTIVE_HIGHLIGHT_CLASS)
    card.removeAttribute('data-lhvj-active')
  }

  applyKeywordHighlight(card: HTMLElement, isKeywordMatched: boolean): void {
    if (isKeywordMatched) {
      card.classList.add(DOM_IDS.KEYWORD_HIGHLIGHT_CLASS)
      card.setAttribute('data-lhvj-keyword', '1')
      return
    }

    card.classList.remove(DOM_IDS.KEYWORD_HIGHLIGHT_CLASS)
    card.removeAttribute('data-lhvj-keyword')
  }

  isJobsPage(): boolean {
    return this.isJobsPath(location.pathname)
  }

  isElementVisible(el: HTMLElement): boolean {
    if (el.hasAttribute('hidden')) return false
    if (el.getAttribute('aria-hidden') === 'true') return false

    const style = window.getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden') return false
    if (parseFloat(style.opacity) === 0) return false

    try {
      const rects = el.getClientRects()
      if (rects && rects.length === 0) return false
    } catch {
      // Conservatively assume visible
    }

    return true
  }

  // ── Private helpers ──────────────────────────────────────────────────

  private getCardFromNode(node: HTMLElement): HTMLElement | null {
    const card = node.closest<HTMLElement>(CARD_SELECTOR_JOINED)
    if (!card) return null
    // Walk up to the topmost matching ancestor so an interior componentkey
    // div does not become the canonical card when a richer wrapper above
    // already matched one of the selectors (e.g. the outer card <a> on
    // the Jobs landing page).
    return this.findTopmostMatch(card, CARD_SELECTOR_JOINED) ?? card
  }

  private getCardFromAnchor(node: HTMLElement): HTMLElement | null {
    const card = node.closest<HTMLElement>(CARD_SELECTOR_JOINED)
    if (card) return this.findTopmostMatch(card, CARD_SELECTOR_JOINED) ?? card

    const fallback = node.closest<HTMLElement>(EXTENDED_CARD_SELECTOR)
    if (fallback) return this.findTopmostMatch(fallback, EXTENDED_CARD_SELECTOR) ?? fallback

    // Search Results page (new design) - card is parent div with componentkey
    const searchResultsCard = node.closest<HTMLElement>('div[componentkey^="job-card"]')
    if (searchResultsCard)
      return this.findTopmostMatch(searchResultsCard, CARD_SELECTOR_JOINED) ?? searchResultsCard

    // Last-resort fallback: treat the anchor itself as the card. This is
    // only safe when the anchor is genuinely inside a list-context card
    // (e.g. the right-rail "More jobs like this" rail where each item is
    // just a single <a>). Anchors that live in the detail panel of a job
    // page are rejected here, because highlighting them would touch the
    // job title and other UI the script must leave alone.
    if (this.isInsideListCard(node) && this.isListJobAnchor(node)) {
      return node
    }

    return null
  }

  /**
   * True when the given anchor's DOM ancestors include a list-context
   * job-card root. This is what distinguishes an anchor that lives inside
   * a job-listings card from an anchor that lives in the right-hand job
   * detail panel of `/jobs/view/<id>` pages.
   */
  private isInsideListCard(node: HTMLElement): boolean {
    if (node.closest('[data-occludable-job-id]')) return true
    if (node.closest('li[data-occludable-job-id]')) return true
    if (node.closest('[role="button"][componentkey^="job-card-component-ref-"]')) return true
    if (node.closest('.job-card-container, .job-card-list__item, .scaffold-layout__list-item')) {
      return true
    }
    // Landing page (e.g. `/jobs/`) feed tiles: each tile is a plain
    // `<a>` with a UUID componentkey and an href pointing at
    // `/jobs/search-results/`. The right-side detail-panel title also
    // matches that pattern, so we additionally require the closest
    // such ancestor to live inside a real `<main>` section, which the
    // detail panel does not.
    if (node.closest('a[componentkey][href*="/jobs/search-results/"]')) {
      return node.closest('main') !== null
    }
    return false
  }

  /** True when the anchor is the kind of `/jobs/view/...` link we want to process. */
  private isListJobAnchor(node: HTMLElement): boolean {
    if (!node.matches('a[href]')) return false
    const href = node.getAttribute('href') || ''
    return (
      href.includes('/jobs/view/') ||
      href.includes('/jobs/collections/') ||
      href.includes('currentJobId=')
    )
  }

  private getCardFromViewedMarker(node: HTMLElement): HTMLElement | null {
    return node.closest<HTMLElement>(EXTENDED_CARD_SELECTOR) ?? null
  }

  /**
   * Walk up from a node and return the topmost element that matches the
   * primary or extended card selector. If no ancestor matches, return the
   * node itself (anchor-as-its-own-card case). Returns `null` only when the
   * input is `null`/`undefined`.
   *
   * @param card  The card candidate (from `getCardFromNode`/`getCardFromAnchor`/etc.)
   * @param useExtended  When `true`, also fall back to `EXTENDED_CARD_SELECTOR`
   *                     if no primary match exists. Used by the marker-fallback
   *                     path so cards only resolvable via extended selectors
   *                     (e.g. `li.jobs-collections-module__list-item`) still
   *                     collapse to a single canonical element.
   */
  private pickCanonicalCard(card: HTMLElement | null, useExtended = false): HTMLElement | null {
    if (!card) return null

    const primaryTop = this.findTopmostMatch(card, CARD_SELECTOR_JOINED)
    if (primaryTop) return primaryTop

    if (useExtended) {
      const extendedTop = this.findTopmostMatch(card, EXTENDED_CARD_SELECTOR)
      if (extendedTop) return extendedTop
    }

    return card
  }

  /**
   * Walk up the DOM from `node` and return the highest ancestor (including
   * the node itself) that matches `selector`. Returns `null` if no match.
   */
  private findTopmostMatch(node: HTMLElement, selector: string): HTMLElement | null {
    let current: HTMLElement | null = node
    let found: HTMLElement | null = null
    while (current) {
      if (current.matches(selector)) {
        found = current
      }
      current = current.parentElement
    }
    return found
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
    if (nodes.length <= 1) return nodes.slice()

    // Deduplicate identical references first.
    const unique: HTMLElement[] = []
    const seen = new WeakSet<HTMLElement>()
    for (const node of nodes) {
      if (seen.has(node)) continue
      seen.add(node)
      unique.push(node)
    }

    if (unique.length <= 1) return unique

    // Sort by document order; ties broken by depth-descending so the outer
    // element precedes the inner.
    const sorted = unique.slice().sort((a, b) => {
      const pos = a.compareDocumentPosition(b)
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1
      if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1
      // Same node: never reached (WeakSet dedup). Sibling case: keep order.
      return 0
    })

    const topmost: HTMLElement[] = []
    for (const node of sorted) {
      let contained = false
      for (const kept of topmost) {
        if (kept.contains(node)) {
          contained = true
          break
        }
      }
      if (!contained) topmost.push(node)
    }
    return topmost
  }

  private isJobsRootPath(pathname: string): boolean {
    return pathname === '/jobs' || pathname === '/jobs/'
  }

  private isJobsSubPath(pathname: string): boolean {
    return pathname.startsWith('/jobs/')
  }

  private isJobsPath(pathname: string): boolean {
    return (
      this.isJobsRootPath(pathname) || this.isJobsSubPath(pathname) || pathname.includes('/jobs')
    )
  }

  private shouldUseAnchorDetection(): boolean {
    return this.isJobsPath(location.pathname)
  }

  private restoreHiddenAnchors(): void {
    document.querySelectorAll<HTMLElement>('a[data-lhvj-hidden-anchor="1"]').forEach((node) => {
      this.applyAnchorVisibility(node, false)
    })
  }

  private getPotentialViewedAnchors(): HTMLElement[] {
    const anchorSet = new Set<HTMLElement>()

    document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((node) => {
      const href = node.getAttribute('href') || ''
      if (
        href.includes('/jobs/view/') ||
        href.includes('/jobs/collections/') ||
        href.includes('/jobs/collections/recommended') ||
        href.includes('/jobs/search/') ||
        href.includes('/jobs/search-results/') ||
        href.includes('currentJobId=') ||
        href.includes('trk=public_jobs')
      ) {
        // Skip anchors that live outside any list-context job card (e.g. the
        // job title in the right-hand detail panel on /jobs/view/<id>).
        // `data-lhvj-hidden-anchor` is set by the script itself, so always
        // process those for cleanup.
        const isScriptManaged = node.getAttribute('data-lhvj-hidden-anchor') === '1'
        if (!isScriptManaged && !this.isInsideListCard(node)) return
        anchorSet.add(node)
      }
    })

    document.querySelectorAll<HTMLElement>(ANCHOR_SELECTOR_JOINED).forEach((node) => {
      anchorSet.add(node)
    })

    document.querySelectorAll<HTMLElement>('a[data-lhvj-hidden-anchor="1"]').forEach((node) => {
      anchorSet.add(node)
    })

    // Search Results page (new design) - find anchors inside job cards
    document
      .querySelectorAll<HTMLElement>('div[componentkey^="job-card"] a[href]')
      .forEach((node) => {
        anchorSet.add(node)
      })

    return Array.from(anchorSet)
  }

  private getDetectedAnchorState(
    anchor: HTMLElement,
    scope: HTMLElement
  ): TDetectedJobState | null {
    if (!this.isElementVisible(anchor)) return null
    const anchorState = this.matcher.getDetectedStateFromElement(anchor)
    if (anchorState) return anchorState

    const descendants = anchor.querySelectorAll<HTMLElement>('[aria-label], [title]')
    for (let i = 0; i < descendants.length; i++) {
      if (!this.isElementVisible(descendants[i])) continue
      const descendantState = this.matcher.getDetectedStateFromElement(descendants[i])
      if (descendantState) {
        return descendantState
      }
    }

    if (scope) {
      return this.getDetectedStateInScope(scope)
    }

    return null
  }

  private getDetectedStateInScope(scope: HTMLElement): TDetectedJobState | null {
    const markerState = this.cardContainsDetectedStateInDescendants(
      scope,
      MARKER_SELECTOR_JOINED,
      24
    )
    if (markerState) return markerState
    return this.cardContainsDetectedStateInDescendants(
      scope,
      '[aria-label], [title], span, small, p, time, li',
      80
    )
  }

  private cardContainsDetectedStateInDescendants(
    card: HTMLElement,
    selector: string,
    maxNodes: number
  ): TDetectedJobState | null {
    const nodes = card.querySelectorAll<HTMLElement>(selector)
    const limit = Math.min(nodes.length, maxNodes)
    let viewedFound = false
    for (let i = 0; i < limit; i++) {
      if (!this.isElementVisible(nodes[i])) continue
      const state = this.matcher.getDetectedStateFromElement(nodes[i])
      if (state === 'applied') return 'applied'
      if (state === 'viewed') viewedFound = true
    }
    return viewedFound ? 'viewed' : null
  }

  private setDetectedState(
    map: Map<HTMLElement, TDetectedJobState>,
    card: HTMLElement,
    state: TDetectedJobState
  ): void {
    const previous = map.get(card)
    if (previous === 'applied') return
    if (state === 'applied' || !previous) {
      map.set(card, state)
    }
  }

  private applyAnchorVisibility(anchor: HTMLElement, shouldHide: boolean): void {
    if (shouldHide) {
      anchor.classList.add(DOM_IDS.HIDDEN_CLASS)
      anchor.setAttribute('data-lhvj-hidden-anchor', '1')
    } else {
      anchor.classList.remove(DOM_IDS.HIDDEN_CLASS)
      anchor.removeAttribute('data-lhvj-hidden-anchor')
    }
  }

  private getPageCurrentJobId(): string | null {
    const currentJobId = new URLSearchParams(location.search).get('currentJobId')
    if (!currentJobId || !/^\d+$/.test(currentJobId)) {
      return null
    }

    return currentJobId
  }

  private cardContainsMatchingCurrentJobId(card: HTMLElement, activeJobId: string): boolean {
    const anchors = card.matches('a[href]')
      ? [card as HTMLAnchorElement]
      : Array.from(card.querySelectorAll<HTMLAnchorElement>('a[href]'))

    for (let i = 0; i < anchors.length; i++) {
      if (this.hrefMatchesCurrentJobId(anchors[i].href, activeJobId)) {
        return true
      }
    }

    // New LinkedIn search-results UI: list cards are a `role="button"`
    // div with a `componentkey="job-card-component-ref-<id>"` attribute
    // and may not contain any <a href="..."> at all. Match the active
    // job id directly against that componentkey.
    const componentKey = card.getAttribute('componentkey')
    if (componentKey) {
      const idMatch = componentKey.match(/job-card-component-ref-(\d+)/)
      if (idMatch && idMatch[1] === activeJobId) {
        return true
      }
    }

    // Walk up the DOM: the active card may not be the canonical topmost
    // element passed in (e.g. an inner <div> while the canonical outer
    // wraps it). Check ancestors for a componentkey match too.
    let ancestor: HTMLElement | null = card.parentElement
    while (ancestor) {
      const ancestorKey = ancestor.getAttribute('componentkey')
      if (ancestorKey) {
        const idMatch = ancestorKey.match(/job-card-component-ref-(\d+)/)
        if (idMatch && idMatch[1] === activeJobId) {
          return true
        }
      }
      ancestor = ancestor.parentElement
    }

    return false
  }

  private hrefMatchesCurrentJobId(href: string | null, activeJobId: string): boolean {
    if (!href) return false

    try {
      const url = new URL(href, location.origin)
      if (url.searchParams.get('currentJobId') === activeJobId) {
        return true
      }

      // New LinkedIn search-results UI: list-card anchors use the
      // `/jobs/view/<id>/` path segment instead of carrying a
      // `currentJobId` query param. Match on the path segment so that
      // opening a job in the side panel correctly highlights the active
      // card in the left list.
      const jobViewMatch = url.pathname.match(/\/jobs\/view\/(\d+)/)
      if (jobViewMatch && jobViewMatch[1] === activeJobId) {
        return true
      }

      return false
    } catch {
      return false
    }
  }
}
