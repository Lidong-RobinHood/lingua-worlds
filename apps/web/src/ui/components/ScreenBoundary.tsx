// Release check 22 Dec 2026 (B1): a screen that cannot be loaded (its file is not on the device and there is no connection) or
// that fails must never leave the learner with a blank app. The tab bar stays; the screen's place says what is needed and
// offers to try again. A failed lazy file stays failed until the page is loaded anew, so "Try again" reloads the app.
import { Component, type ReactNode } from 'react';
import { NeedsInternet } from './NeedsInternet';

export class ScreenBoundary extends Component<{ /** a new screen starts clean */ at: string; online(): boolean; onRetry(): void; children: ReactNode }, { failedAt?: string }> {
  override state: { failedAt?: string } = {};
  static getDerivedStateFromError(): { failedAt: string } {
    return { failedAt: '?' };
  }
  override componentDidCatch(): void {
    this.setState({ failedAt: this.props.at });
  }
  override componentDidUpdate(prev: { at: string }): void {
    if (this.state.failedAt !== undefined && prev.at !== this.props.at) this.setState({ failedAt: undefined });
  }
  override render(): ReactNode {
    return this.state.failedAt === undefined ? this.props.children : <NeedsInternet failed={this.props.online()} onRetry={this.props.onRetry} />;
  }
}
