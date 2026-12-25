"use client";

import { Component, type ReactNode } from "react";

type SceneBoundaryProps = { onError: () => void; children: ReactNode };

/** A failed download or a WebGL error ends here and never reaches the page. */
export class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
