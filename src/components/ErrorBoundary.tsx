import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0] dark:bg-[#101714] text-[#202824] dark:text-[#F2EFE9] p-6">
          <div className="max-w-md w-full rounded-xl border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <h1 className="font-display text-xl font-bold">
              কিছু একটা সমস্যা হয়েছে / Something went wrong
            </h1>
            <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75">
              অনুগ্রহ করে পেজটি রিলোড করুন অথবা পুনরায় চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[40px]"
            >
              রিলোড করুন / Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
