import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const iconDimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-9 h-9' : 'w-8 h-8';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          className="fill-[#203A32] dark:fill-[#315B4D]"
        />
        <path
          d="M9.5 11.5C9.5 10.6716 10.1716 10 11 10H16.5C17.3284 10 18 10.6716 18 11.5V25.5C18 25.5 15.8 24.2 13.75 24.2C11.7 24.2 9.5 25.5 9.5 25.5V11.5Z"
          className="stroke-[#F7F5F0]"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M26.5 11.5C26.5 10.6716 25.8284 10 25 10H19.5C18.6716 10 18 10.6716 18 11.5V25.5C18 25.5 20.2 24.2 22.25 24.2C24.3 24.2 26.5 25.5 26.5 25.5V11.5Z"
          className="stroke-[#F7F5F0]"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 7.5L20.5 12.2L18 13.5L15.5 12.2L18 7.5Z"
          className="fill-[#D8B878]"
        />
      </svg>
      <span
        className={`font-display font-bold tracking-tight text-[#203A32] dark:text-[#F2EFE9] whitespace-nowrap shrink-0 ${textSize}`}
      >
        RH Learn
      </span>
    </span>
  );
}
