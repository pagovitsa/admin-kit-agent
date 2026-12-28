import { Children, isValidElement, Suspense, type ReactNode } from 'react'

/** Static children, or the render function of a dynamic collection (which has nothing to wait for). */
type CollectionChildren = ReactNode | ((...values: never[]) => ReactNode)

/**
 * Waits for a collection's items to arrive before React Aria builds the collection.
 *
 * Every wrapper around a React Aria collection (Tabs, Breadcrumbs, Select, Menu…) calls this with
 * its `children` during render, before it renders the React Aria component.
 *
 * Why: React Aria collects the items in one ordered pass during the server render and cannot pick
 * up one that renders later. Items written in a Server Component reach the wrapper through the RSC
 * stream, where React may hand over an element as a lazy reference to a row that has not arrived
 * yet (it does this once a row grows past a few kilobytes). Left alone, the server HTML misses
 * those items (tabs, crumbs, the selected option's text) and hydration fails with React error 418.
 *
 * How: `Children.forEach` resolves lazy references and, while one is still pending, suspends the
 * calling component, which sits above the collection. The walk follows `props.children` so
 * sections and nested items are covered. It does not enter a Suspense boundary or any element
 * whose type is listed in `stopAt` (content that is not part of the collection, such as tab
 * panels), so that content keeps streaming.
 */
export function settleStreamedChildren(
  children: CollectionChildren,
  stopAt: readonly unknown[] = [],
): void {
  if (typeof children === 'function') return

  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: CollectionChildren }>(child)) return
    if (child.type === Suspense || stopAt.includes(child.type)) return
    settleStreamedChildren(child.props.children, stopAt)
  })
}
