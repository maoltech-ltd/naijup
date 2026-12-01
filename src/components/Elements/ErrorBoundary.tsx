"use client";

import { Component, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  // Rendered instead of the children when they throw. Defaults to nothing, so a
  // broken non-essential widget disappears instead of taking the page with it.
  fallback?: ReactNode;
};

type State = { hasError: boolean };

// Contains render errors from non-essential widgets (tickers, sliders, lazily
// loaded market panels). Without it, an error in a component in the root layout
// — e.g. a ChunkLoadError after a redeploy — replaces the whole page with
// Next's "Application error" screen, which is what Googlebot ends up indexing.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Widget failed to render:", error);
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}
